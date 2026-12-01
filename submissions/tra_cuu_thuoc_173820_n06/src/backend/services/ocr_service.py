"""OCR orchestration: PaddleOCR locally, Ollama for structuring, JSON cache."""
from __future__ import annotations

import asyncio
import json
import os
import time
from pathlib import Path

from starlette.concurrency import run_in_threadpool

from services.image_cache_service import get_or_create_cached_result
from services.local_ocr_service import extract_text_from_bytes
from services.groq_vision_service import GroqVisionError, transcribe_prescription_image
from services.processing_mode import resolve_llm_mode
from services.prescription_parser import (
    parse_prescription_text,
    parse_medicine_package_text,
)


# Văn bản OCR của đơn thuốc chứa thông tin bệnh nhân (họ tên, tuổi, mã y lệnh, SĐT...).
# Mặc định không đưa vào kết quả API, cache và lịch sử. Đặt OCR_INCLUDE_RAW_TEXT=1 để bật
# (ví dụ khi gỡ lỗi trên dữ liệu đã ẩn danh).
_PRIVATE_KEYS = ("raw_ocr_text", "corrected_ocr_text", "debug_notes")


def _include_raw_text() -> bool:
    return os.getenv("OCR_INCLUDE_RAW_TEXT", "0").strip() == "1"


def _strip_private_text(result: dict) -> dict:
    if _include_raw_text():
        return result
    return {k: v for k, v in result.items() if k not in _PRIVATE_KEYS}


def _groq_fallback_reason(paddle_result: dict, ocr_metadata: dict) -> str | None:
    """Conservative trigger: low Paddle confidence or no extracted medicines."""
    try:
        threshold = float(os.getenv("GROQ_FALLBACK_CONFIDENCE", "0.78"))
    except ValueError:
        threshold = 0.78
    confidence = ocr_metadata.get("mean_confidence")
    if confidence is None or confidence < threshold:
        return "low_or_missing_paddle_confidence"
    if not (paddle_result.get("medicines") or []):
        return "no_medicines_extracted"
    return None


def _parse_with_groq(image_bytes: bytes) -> dict:
    vision_text, vision_metadata = transcribe_prescription_image(image_bytes)
    # Dùng parser luật hiện có. Không gọi Ollama lần thứ hai và không để model
    # tự xác minh tên thuốc/liều dùng; các bước đối chiếu CSDL vẫn được giữ nguyên.
    parsed = parse_prescription_text(vision_text, llm_mode="off", ocr_metadata={
        "provider": "groq", "confidence_available": False,
    })
    processing = parsed.setdefault("processing", {})
    processing["mode"] = "groq"
    processing["method"] = "groq_vision_transcription+rules"
    processing["vision"] = vision_metadata
    processing["llm_attempted"] = True
    processing["llm_used"] = True
    parsed["vision_metadata"] = vision_metadata
    return parsed


def _process_prescription_bytes(image_bytes: bytes, llm_mode: str | None = None) -> dict:
    mode = resolve_llm_mode(llm_mode)

    def build():
        started = time.perf_counter()
        if mode == "groq":
            parsed = _parse_with_groq(image_bytes)
            parsed.setdefault("processing", {}).setdefault("timings_ms", {})["ocr_and_parse"] = round((time.perf_counter() - started) * 1000)
            return _strip_private_text(parsed)

        text, ocr_metadata = extract_text_from_bytes(image_bytes, return_metadata=True)
        ocr_ms = round((time.perf_counter() - started) * 1000)
        parsed = parse_prescription_text(text, llm_mode=mode, ocr_metadata=ocr_metadata)
        timings = parsed.setdefault("processing", {}).setdefault("timings_ms", {})
        timings["ocr"] = ocr_ms
        timings["ocr_and_parse"] = round((time.perf_counter() - started) * 1000)

        # Fallback Vision chỉ kích hoạt sau khi PaddleOCR + parser đã chạy.
        # Nếu Groq lỗi, giữ nguyên kết quả PaddleOCR và ghi cảnh báo thay vì làm hỏng request.
        fallback_reason = _groq_fallback_reason(parsed, ocr_metadata) if mode == "fallback" else None
        if fallback_reason:
            try:
                groq_result = _parse_with_groq(image_bytes)
                groq_result.setdefault("processing", {}).setdefault("timings_ms", {})["paddleocr_first_pass"] = ocr_ms
                groq_result["processing"]["mode"] = "fallback_groq"
                groq_result["processing"]["fallback_reason"] = fallback_reason
                parsed = groq_result
            except Exception as exc:  # noqa: BLE001
                parsed.setdefault("warnings", []).append(
                    f"Groq Vision fallback không thành công; đang dùng kết quả PaddleOCR: {str(exc)[:250]}"
                )
                parsed.setdefault("processing", {})["groq_fallback_error"] = str(exc)[:500]

        return _strip_private_text(parsed)

    t0 = time.perf_counter()
    result, cache_hit = get_or_create_cached_result(
        image_bytes=image_bytes,
        task=f"prescription:llm-{mode}",
        builder=build,
    )
    result = dict(result)
    result["cache"] = {"hit": cache_hit}
    processing = result.get("processing") or {}
    if processing.get("mode") in ("groq", "fallback_groq"):
        result["engine"] = "groq-vision+rules+drug-db"
    else:
        used_llm = bool(processing.get("llm_used"))
        result["engine"] = "paddleocr+rules+ollama" if used_llm else "paddleocr+rules"
    if cache_hit:
        processing = result.setdefault("processing", {})
        processing["from_cache"] = True
        processing.setdefault("timings_ms", {})["cache_lookup"] = round((time.perf_counter() - t0) * 1000)
    return result


def _identify_medicine_bytes(image_bytes: bytes, llm_mode: str | None = None) -> dict:
    mode = resolve_llm_mode(llm_mode)

    from services.package_recognition import recognize_package

    def build():
        return _strip_private_text(recognize_package(image_bytes, mode))

    result, cache_hit = get_or_create_cached_result(
        image_bytes=image_bytes,
        task=f"medicine_package:v5:llm-{mode}",
        builder=build,
    )
    result = dict(result)
    result["cache"] = {"hit": cache_hit}
    result["engine"] = result.get("engine", "paddleocr+rules")
    return result


async def process_prescription_image(image_path: str, llm_mode: str | None = None) -> str:
    """Backward-compatible signature: image path in, JSON string out."""
    path = Path(image_path)
    if not path.is_file():
        raise FileNotFoundError(f"Không tìm thấy ảnh đơn thuốc: {image_path}")
    image_bytes = await run_in_threadpool(path.read_bytes)
    result = await run_in_threadpool(_process_prescription_bytes, image_bytes, llm_mode)
    return json.dumps(result, ensure_ascii=False)


async def identify_medicine_image_logic(image_bytes, content_type, db):
    """Backward-compatible signature; db remains unused by the OCR stage."""
    if not image_bytes:
        raise ValueError("Ảnh thuốc tải lên rỗng.")
    return await run_in_threadpool(_identify_medicine_bytes, image_bytes)
