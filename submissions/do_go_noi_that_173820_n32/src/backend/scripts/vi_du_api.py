"""Sinh ví dụ request/response THẬT cho tài liệu API (bằng chứng câu 9). Chạy trong backend/ khi máy chủ demo đang chạy:

    python scripts/vi_du_api.py [--url http://127.0.0.1:8000] [--ra vi_du.md] [--openapi openapi.json]

Mỗi ví dụ là một lời gọi HTTP thật tới máy chủ; script so mã HTTP nhận được với mã mong đợi và trả mã thoát 1 nếu có
ví dụ nào lệch, nên tài liệu sinh ra chỉ chứa kết quả đã kiểm chứng.

Script tạo một đơn hàng rồi thanh toán nó bằng webhook ký với khóa PayOS của máy này, nên chỉ chạy khi máy chủ báo
che_do_demo = true (DEV_MODE=1). Token và mật khẩu được che trước khi ghi ra; mật khẩu lấy từ tài khoản demo trong
app/seed.py, không in ra.
"""
import argparse
import json
import re
import sys
import uuid
from datetime import datetime
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.adapters.payment import ky_payos  # noqa: E402
from app.config import settings  # noqa: E402
from app.seed import TAI_KHOAN  # noqa: E402

MAT_KHAU = {ten: mk for ten, _, _, mk in TAI_KHOAN}
VAI_TRO = {ten: {"CHU": "Chủ", "THO": "Thợ", "QUAN_TRI": "Quản trị"}[vt] for ten, _, vt, _ in TAI_KHOAN}
_RE_JWT = re.compile(r"eyJ[\w-]+\.[\w-]+\.[\w-]+")
MA_HANG = "KE-TIVI-MDF-1800"
TU_KHOA = "giuong 1m8 soi"


def json_dep(x) -> str:
    return _RE_JWT.sub("<token JWT, đã che>", json.dumps(x, ensure_ascii=False, indent=2))


def rut_gon(obj: dict, giu: list[str]) -> dict:
    """Chỉ giữ các trường cần cho ví dụ; ghi rõ số trường đã lược để người đọc không tưởng đó là toàn bộ."""
    ra = {k: obj[k] for k in giu if k in obj}
    if len(obj) > len(ra):
        ra["…"] = f"lược {len(obj) - len(ra)} trường khác của response thật"
    return ra


class GhiVidu:
    def __init__(self, client: httpx.Client):
        self.client = client
        self.vi_du: list[dict] = []

    def goi(self, tieu_de: str, mong_doi: int, method: str, path: str, *, nguoi: str | None = None,
            token: dict | None = None, headers: dict | None = None, json_body=None, params=None,
            body_hien_thi=None, header_hien_thi: dict | None = None, rut: list[str] | None = None,
            ghi_chu: str = "") -> httpx.Response:
        h = dict(headers or {})
        hien = dict(header_hien_thi or {})
        if nguoi:
            h["Authorization"] = f"Bearer {token[nguoi]}"
            hien = {"Authorization": f"Bearer <token của {VAI_TRO[nguoi]} ({nguoi}), đã che>", **hien}
        for k, v in h.items():
            hien.setdefault(k, v)
        r = self.client.request(method, path, headers=h, json=json_body, params=params)
        try:
            body = r.json()
        except ValueError:
            body = r.text
        hien_body = rut_gon(body, rut) if rut and isinstance(body, dict) else body
        self.vi_du.append({"tieu_de": tieu_de, "method": method, "path": path, "params": params,
                           "headers": hien, "request": body_hien_thi if body_hien_thi is not None else json_body,
                           "mong_doi": mong_doi, "status": r.status_code, "response": hien_body, "ghi_chu": ghi_chu})
        dung = "đúng" if r.status_code == mong_doi else "SAI"
        print(f"[{dung}] {r.status_code} (mong đợi {mong_doi}) {method} {path} - {tieu_de}")
        return r

    @property
    def deu_dung(self) -> bool:
        return all(v["status"] == v["mong_doi"] for v in self.vi_du)

    def markdown(self, url: str, openapi: dict) -> str:
        so_path = len(openapi.get("paths", {}))
        so_op = sum(1 for p in openapi.get("paths", {}).values() for m in p if m in
                    ("get", "post", "put", "patch", "delete"))
        dong = [
            "# Ví dụ request/response của API", "",
            f"- Sinh tự động bởi `backend/scripts/vi_du_api.py` lúc {datetime.now():%d/%m/%Y %H:%M}, gọi HTTP thật tới "
            f"máy chủ demo `{url}` ({openapi.get('info', {}).get('title', '')}, phiên bản "
            f"{openapi.get('info', {}).get('version', '')}; OpenAPI có {so_path} đường dẫn, {so_op} thao tác).",
            "- Script so mã HTTP nhận được với mã mong đợi ở từng ví dụ và chỉ ghi file khi tất cả khớp.",
            "- Token JWT và mật khẩu đã được che. Response dài được lược bớt trường và có ghi rõ chỗ lược.", "",
            "| # | Tình huống | Endpoint | Mong đợi | Nhận được |", "|---|---|---|---:|---:|"]
        for i, v in enumerate(self.vi_du, 1):
            dong.append(f"| {i} | {v['tieu_de']} | `{v['method']} {v['path']}` | {v['mong_doi']} | {v['status']} |")
        dong.append("")
        for i, v in enumerate(self.vi_du, 1):
            q = ("?" + "&".join(f"{k}={val}" for k, val in v["params"].items())) if v["params"] else ""
            dong += [f"### {i}. {v['tieu_de']}", "", f"`{v['method']} {v['path']}{q}`", ""]
            if v["headers"]:
                dong += ["Header: " + ", ".join(f"`{k}: {val}`" for k, val in v["headers"].items()), ""]
            if v["request"] is not None:
                dong += ["Request:", "", "```json", json_dep(v["request"]), "```", ""]
            dong += [f"Response `{v['status']}`:", "", "```json", json_dep(v["response"]), "```", ""]
            if v["ghi_chu"]:
                dong += [v["ghi_chu"], ""]
        return "\n".join(dong)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--url", default="http://127.0.0.1:8000")
    p.add_argument("--ra", type=Path, help="ghi tài liệu Markdown ra file này")
    p.add_argument("--openapi", type=Path, help="ghi /openapi.json của máy chủ ra file này")
    a = p.parse_args()

    with httpx.Client(base_url=a.url, timeout=30) as client:
        if not client.get("/api/suc-khoe").json().get("che_do_demo"):
            print("Máy chủ không ở chế độ demo (DEV_MODE=1). Dừng để không tạo đơn trên dữ liệu thật.")
            return 2
        openapi = client.get("/openapi.json").json()
        g = GhiVidu(client)
        token = {}

        g.goi("Kiểm tra máy chủ (công khai)", 200, "GET", "/api/suc-khoe")
        g.goi("Đăng nhập sai mật khẩu", 401, "POST", "/api/auth/dang-nhap",
              json_body={"ten_dang_nhap": "anhnam", "mat_khau": "sai-mat-khau"},
              body_hien_thi={"ten_dang_nhap": "anhnam", "mat_khau": "<mật khẩu sai>"})
        for ten in ("anhnam", "covan"):
            r = g.goi(f"Đăng nhập vai trò {VAI_TRO[ten]}", 200, "POST", "/api/auth/dang-nhap",
                      json_body={"ten_dang_nhap": ten, "mat_khau": MAT_KHAU[ten]},
                      body_hien_thi={"ten_dang_nhap": ten, "mat_khau": "<mật khẩu demo, đã che>"})
            token[ten] = r.json()["token"]

        tham_so = {"q": TU_KHOA, "gioi_han": 1}
        g.goi("Tra giá khi chưa đăng nhập", 401, "GET", "/api/hang-hoa/tim-kiem", params=tham_so)
        r_tho = g.goi("Tra giá, vai trò Thợ: không có giá vốn, giá sàn", 200, "GET", "/api/hang-hoa/tim-kiem",
                      params=tham_so, nguoi="anhnam", token=token)
        r_chu = g.goi("Tra giá, vai trò Chủ: có giá vốn, giá sàn", 200, "GET", "/api/hang-hoa/tim-kiem",
                      params=tham_so, nguoi="covan", token=token)
        hang_tho, hang_chu = r_tho.json()["ket_qua"][0], r_chu.json()["ket_qua"][0]
        an = sorted(set(hang_chu) - set(hang_tho))
        if not {"gia_von", "gia_san"} <= set(an):
            print(f"SAI: Thợ vẫn thấy giá nội bộ (trường chỉ Chủ thấy: {an})")
            return 1
        g.vi_du[-1]["ghi_chu"] = (f"So với ví dụ trước, response của Thợ thiếu đúng các trường: "
                                  f"{', '.join(f'`{x}`' for x in an)} (lọc ở `catalog.an_gia_noi_bo`).")

        khoa = str(uuid.uuid4())
        than_don = {"dong": [{"ma": MA_HANG, "so_luong": 1}], "ghi_chu": "Ví dụ tài liệu API"}
        r = g.goi("Tạo đơn (Thợ) kèm Idempotency-Key", 200, "POST", "/api/don-hang", nguoi="anhnam", token=token,
                  headers={"Idempotency-Key": khoa}, json_body=than_don)
        don = r.json()
        if any(k in d for d in don["dong"] for k in ("gia_von_chup", "gia_san_chup")):
            print("SAI: Thợ nhận được giá vốn/giá sàn chụp trong dòng đơn")
            return 1
        g.vi_du[-1]["ghi_chu"] = (
            f"Đơn ở trạng thái `{don['trang_thai']}` và đang giữ chỗ hàng tới `giu_cho_den`. Dòng đơn chụp lại giá niêm "
            f"yết lúc bán (`gia_niem_yet_chup`); `gia_von_chup`, `gia_san_chup` có trong CSDL nhưng không trả cho Thợ.")
        g.goi("Gửi lại đúng request đó (mạng chập chờn, bấm hai lần)", 200, "POST", "/api/don-hang", nguoi="anhnam",
              token=token, headers={"Idempotency-Key": khoa}, json_body=than_don,
              rut=["id", "ma", "trang_thai", "tong_tien", "trung_lap"],
              ghi_chu=f"Cùng `id` = {don['id']} với lần 1 và `trung_lap: true`: không sinh đơn thứ hai, không giữ chỗ "
                      f"thêm hàng (khóa advisory theo key + cột `idempotency_key` UNIQUE).")
        g.goi("Tạo đơn chưa đăng nhập", 401, "POST", "/api/don-hang", json_body=than_don)
        g.goi("Tạo đơn với số lượng 0 (vi phạm `so_luong > 0`)", 422, "POST", "/api/don-hang", nguoi="anhnam",
              token=token, json_body={"dong": [{"ma": MA_HANG, "so_luong": 0}]})
        g.goi("Tạo đơn vượt tồn khả dụng", 409, "POST", "/api/don-hang", nguoi="anhnam", token=token,
              json_body={"dong": [{"ma": MA_HANG, "so_luong": 9999}]},
              ghi_chu="Không có đơn nào được tạo: lỗi nghiệp vụ làm cả giao dịch ROLLBACK.")
        g.goi("Thợ xem công nợ (chỉ Chủ được xem)", 403, "GET", "/api/cong-no", nguoi="anhnam", token=token)
        g.goi("Xem đơn không tồn tại", 404, "GET", "/api/don-hang/999999999", nguoi="anhnam", token=token)

        data = {"orderCode": don["id"], "amount": don["con_phai_thu"], "description": f"{don['ma']} CK",
                "reference": f"FT{uuid.uuid4().hex[:10].upper()}",
                "transactionDateTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
        chu_ky = ky_payos(data, settings.payos_checksum_key)
        ky_hien = chu_ky[:12] + "…(HMAC-SHA256, 64 ký tự hex)"
        g.goi("Webhook tiền về với chữ ký sai", 400, "POST", "/api/webhook/payos",
              json_body={"data": data, "signature": "0" * 64})
        g.goi("Webhook tiền về, chữ ký đúng", 200, "POST", "/api/webhook/payos",
              json_body={"data": data, "signature": chu_ky}, body_hien_thi={"data": data, "signature": ky_hien},
              ghi_chu="Nội dung chuyển khoản có mã đơn và đủ số tiền, nên đơn được chốt ngay trong cùng giao dịch "
                      "(`orders.chot_don`: xuất kho, lập phiếu bán hàng, ghi dòng `hoa_don_dt`). Xem ví dụ cuối.")
        g.goi("PayOS gửi lại đúng webhook đó", 200, "POST", "/api/webhook/payos",
              json_body={"data": data, "signature": chu_ky}, body_hien_thi={"data": data, "signature": ky_hien},
              ghi_chu="Không ghi nhận tiền hai lần: `giao_dich_nh.ma_bam` UNIQUE + `ON CONFLICT DO NOTHING`.")
        r = g.goi("Xem lại đơn sau khi tiền về", 200, "GET", f"/api/don-hang/{don['id']}", nguoi="anhnam",
                  token=token, rut=["id", "ma", "trang_thai", "trang_thai_giao", "tong_tien", "da_thu", "con_phai_thu"])
        sau = r.json()
        g.vi_du[-1]["ghi_chu"] = (
            f"Trong phần đã lược của response này: `dong[0].da_xuat` = {json.dumps(sau['dong'][0]['da_xuat'])}, "
            f"`hoa_don.trang_thai` = `{(sau['hoa_don'] or {}).get('trang_thai')}` (đơn không yêu cầu hóa đơn nên "
            f"không gửi sang nhà cung cấp HĐĐT), `len(thanh_toan)` = {len(sau['thanh_toan'])}: chỉ một lần thu dù "
            f"webhook đến hai lần.")

    if not g.deu_dung:
        print("Có ví dụ trả mã HTTP khác mong đợi: không ghi file.")
        return 1
    van_ban = g.markdown(a.url, openapi)
    if a.ra:
        a.ra.write_text(van_ban + "\n", encoding="utf-8")
        print(f"Đã ghi {a.ra}")
    if a.openapi:
        a.openapi.write_text(json.dumps(openapi, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Đã ghi {a.openapi}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
