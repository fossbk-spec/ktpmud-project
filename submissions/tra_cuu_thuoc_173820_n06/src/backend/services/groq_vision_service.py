
"""Groq Vision adapter for direct prescription-image transcription.

Groq returns plain OCR text. Python builds the metadata.
The deterministic parser remains responsible for structuring and validating.
"""
from __future__ import annotations

import base64
import os
import re
from typing import Any

import requests


class GroqVisionError(RuntimeError):
    pass


def _image_mime(image_bytes: bytes) -> str:
    if image_bytes.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if image_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if image_bytes.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if image_bytes.startswith(b"RIFF") and image_bytes[8:12] == b"WEBP":
        return "image/webp"
    raise GroqVisionError(
        "Định dạng ảnh không được hỗ trợ (chỉ JPEG, PNG, WEBP hoặc GIF)."
    )


def transcribe_prescription_image(
    image_bytes: bytes,
    *,
    document_type: str = "prescription",
) -> tuple[str, dict[str, Any]]:
    """Send the original image to Groq Vision and return faithful OCR text."""

    if not image_bytes:
        raise GroqVisionError("Ảnh đơn thuốc tải lên rỗng.")

    if len(image_bytes) > 20 * 1024 * 1024:
        raise GroqVisionError("Ảnh vượt giới hạn 20 MB của Groq Vision.")

    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        raise GroqVisionError("Chưa cấu hình GROQ_API_KEY trong file .env.")

    model = os.getenv(
        "GROQ_VISION_MODEL", "qwen/qwen3.8-27b"
    ).strip()

    if not model:
        raise GroqVisionError("GROQ_VISION_MODEL đang để trống.")

    try:
        timeout = max(10, int(os.getenv("GROQ_TIMEOUT", "90")))
    except ValueError:
        timeout = 90

    try:
        max_tokens = int(
            os.getenv("GROQ_MAX_COMPLETION_TOKENS", "8192")
        )
    except ValueError:
        max_tokens = 8192

    if max_tokens < 256:
        raise GroqVisionError(
            "GROQ_MAX_COMPLETION_TOKENS phải từ 256 trở lên."
        )

    mime = _image_mime(image_bytes)
    encoded = base64.b64encode(image_bytes).decode("ascii")

    prompt = """Bạn là hệ thống OCR chuyên đọc đơn thuốc tiếng Việt.

NHIỆM VỤ DUY NHẤT: chép lại chính xác chữ và số nhìn thấy trong ảnh.

QUY TẮC:
- Chép nguyên văn tên thuốc, hàm lượng, dạng bào chế, số lượng,
  đơn vị, liều dùng, đường dùng và hướng dẫn sử dụng.
- Giữ nguyên thứ tự các dòng và số thứ tự.
- Mỗi thuốc trong bảng phải nằm trên một dòng riêng.
- Phân tách các cột bằng dấu |, giữ đúng thứ tự cột.
- Giữ các tiêu đề như Sáng, Trưa, Chiều, Tối, SL, Cách dùng.
- Không tự sửa tên thuốc hoặc chính tả.
- Không suy luận tên thuốc từ kiến thức y khoa.
- Chữ hoặc số không đọc được phải ghi [không rõ].
- Không tự điền thông tin còn thiếu.
- Bỏ qua thông tin cá nhân không cần thiết như họ tên, địa chỉ,
  số điện thoại và mã bệnh nhân.
- Không tư vấn, giải thích hoặc đưa ra kết luận y khoa.

ĐỊNH DẠNG ĐẦU RA:
Chỉ trả về văn bản OCR thuần.
Không tạo JSON.
Không dùng Markdown hoặc code block.
Không thêm lời mở đầu hay lời giải thích.

Nếu ảnh không phải đơn thuốc, bắt đầu bằng:
[KHÔNG PHẢI ĐƠN THUỐC]
"""

    if document_type == "medicine_package":
        prompt = """Bạn là hệ thống OCR đọc hộp, vỉ, chai và nhãn thuốc.
Chép nguyên văn mọi chữ nhìn thấy, đặc biệt tên thương mại, hoạt chất, hàm lượng,
dạng bào chế, nhà sản xuất và số đăng ký. Giữ từng dòng, không dịch, không sửa
chính tả, không suy đoán hay bổ sung thông tin. Chữ không rõ ghi [không rõ].
Đầu ra gồm các dòng nhãn sau (giá trị UNKNOWN nếu không đọc được):
TEN_SAN_PHAM: tên đầy đủ in trên bao bì, ghép các dòng thuộc cùng tên, giữ cả hậu tố, dạng tiếng Anh và hàm lượng nếu nằm trong tên.
TEN_THUONG_MAI: tên thương mại riêng. TEN_SAN_PHAM không chứa dòng thành phần hoạt chất, công dụng, quy cách hoặc tên hãng; giữ hậu tố thực sự thuộc tên. Không ghép mọi dòng liền kề.
HAM_LUONG: hàm lượng đầy đủ, giữ tỷ lệ và đơn vị.
HOAT_CHAT: thành phần hoạt chất ghi trên ảnh.
DANG_BAO_CHE: dạng bào chế ghi trên ảnh.
QUY_CACH: quy cách đóng gói.
SO_DANG_KY: số đăng ký ghi trên ảnh.
NHA_SAN_XUAT: tên nhà sản xuất nếu ghi rõ.
Sau các trường trên, ghi VAN_BAN_GOC: rồi chép các dòng chữ nhìn thấy. Đọc cả chữ in dọc, xoay và nghiêng. Không lấy mô tả công dụng, logo hay tên nhà sản xuất làm tên sản phẩm. Không tự thêm hậu tố hoặc hàm lượng vào tên nếu không nằm trong tên in trên ảnh.
Chỉ trả văn bản thuần, không JSON, không Markdown, không giải thích.
Nếu ảnh không phải bao bì thuốc, trả đúng [KHÔNG PHẢI BAO BÌ THUỐC]."""
    elif document_type != "prescription":
        raise ValueError("Unsupported document type")

    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime};base64,{encoded}"
                        },
                    },
                ],
            }
        ],
        "temperature": 0,
        "max_completion_tokens": max_tokens,
        "stream": False,
    }

    url = (
        os.getenv(
            "GROQ_API_BASE",
            "https://api.groq.com/openai/v1",
        ).rstrip("/")
        + "/chat/completions"
    )

    try:
        response = requests.post(
            url,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=(10, timeout),
        )

        if response.status_code >= 400:
            detail = response.text[:700]
            raise GroqVisionError(
                f"Groq API HTTP {response.status_code}: {detail}"
            )

        body = response.json()

    except requests.Timeout as exc:
        raise GroqVisionError(
            f"Groq xử lý quá {timeout} giây."
        ) from exc

    except requests.RequestException as exc:
        raise GroqVisionError(
            f"Không kết nối được Groq: {exc}"
        ) from exc

    except (ValueError, TypeError) as exc:
        raise GroqVisionError(
            "Phản hồi Groq không đúng định dạng."
        ) from exc

    try:
        choice = body["choices"][0]
        message = choice["message"]
        content = message.get("content")
        finish_reason = choice.get("finish_reason")
    except (KeyError, IndexError, TypeError) as exc:
        raise GroqVisionError(
            "Groq không trả về nội dung nhận diện."
        ) from exc

    # Không sử dụng kết quả OCR bị cắt giữa chừng.
    if finish_reason == "length":
        raise GroqVisionError(
            "Groq đã hết giới hạn token trước khi đọc xong ảnh. "
            f"Giới hạn hiện tại: {max_tokens}. "
            "Hãy kiểm tra GROQ_MAX_COMPLETION_TOKENS."
        )

    if not isinstance(content, str) or not content.strip():
        raise GroqVisionError(
            "Groq không đọc được nội dung chữ trong ảnh."
        )

    text = content.strip()

    # Bỏ code fence nếu mô hình vẫn tự thêm vào.
    text = re.sub(
        r"^```(?:text)?\s*|\s*```$",
        "",
        text,
        flags=re.IGNORECASE,
    ).strip()

    if not text:
        raise GroqVisionError(
            "Groq trả về nội dung OCR rỗng."
        )

    if document_type == "medicine_package" and text.startswith("[KHÔNG PHẢI BAO BÌ THUỐC]"):
        raise ValueError("Ảnh không phải bao bì thuốc hoặc không nhận diện được bao bì.")

    is_other = text.startswith("[KHÔNG PHẢI ĐƠN THUỐC]")
    if is_other:
        text = text.replace(
            "[KHÔNG PHẢI ĐƠN THUỐC]", "", 1
        ).strip()

    uncertain_lines = [
        line.strip()
        for line in text.splitlines()
        if "[không rõ]" in line.lower()
    ]

    usage = body.get("usage") or {}

    metadata = {
        "provider": "groq",
        "model": model,
        "document_type": "other" if is_other else document_type,
        "uncertain_regions": uncertain_lines,
        "input_tokens": usage.get("prompt_tokens"),
        "output_tokens": usage.get("completion_tokens"),
        "finish_reason": finish_reason,
    }

    return text, metadata
