"""Kế hoạch truy vấn (EXPLAIN ANALYZE) của các câu SQL quan trọng (bằng chứng câu 8). Chạy trong backend/:

    python scripts/ke_hoach_truy_van.py [--ra bao_cao.md]

Câu SQL được bắt từ chính hàm của ứng dụng (catalog.tim_kiem, inventory.ton, inventory.khoa_bien_the), không viết
tay lại. Mỗi câu được chạy nóng một lần rồi mới đo. Dữ liệu giả để đo ở quy mô lớn (20.000 mặt hàng, 200.000 dòng sổ
cái) nằm trong giao dịch và bị ROLLBACK, nên chạy trên CSDL thật cũng không để lại dữ liệu nào.

Ba chi tiết để số đo không bị sai lệch (đã gặp cả ba khi viết script này):
- ANALYZE ghi số dòng ước lượng (pg_class.reltuples) ngay tại chỗ, không theo giao dịch, nên ROLLBACK không trả nó về:
  planner sẽ tiếp tục tưởng bảng có 20.000 dòng. Các dòng đã ROLLBACK cũng thành dòng chết làm phình bảng và index.
  Vì vậy script chạy VACUUM (ANALYZE) bien_the, so_cai_ton rồi ANALYZE toàn CSDL, trước khi đo và sau mỗi lần ROLLBACK
  (chỉ là bảo trì, không đổi dữ liệu; bảng nào vai trò không sở hữu thì PostgreSQL bỏ qua kèm cảnh báo).
- Index GIN mặc định bật fastupdate: 20.000 dòng chèn một lượt nằm trong "pending list" chưa sắp xếp, khiến index trông
  đắt và planner chọn Seq Scan. Thực tế mặt hàng được thêm dần và autovacuum dọn pending list, nên sau khi chèn script
  gọi gin_clean_pending_list() để index ở trạng thái như khi chạy thật.
- Lần chạy đầu trong phiên còn tốn thời gian nạp catalog/hàm, nên mỗi câu được chạy nóng một lần rồi mới đo.
"""
import argparse
import re
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import db  # noqa: E402
from app.config import settings  # noqa: E402
from app.security import NguoiDung  # noqa: E402
from app.services import catalog, inventory  # noqa: E402

TU_KHOA = "giuong 1m8 soi"
_RE_QUET = re.compile(r"(Seq Scan|Index Only Scan|Index Scan|Bitmap Index Scan|Bitmap Heap Scan)"
                      r"(?: Backward)?(?: using (\S+))? on (\S+)")
_RE_QUET_INDEX = re.compile(r"Bitmap Index Scan on (\S+)")


class BatCauLenh:
    """Bọc kết nối. Câu lệnh đầu tiên có chứa `mau` được chạy thêm một lần dưới EXPLAIN (ANALYZE, BUFFERS)."""

    def __init__(self, conn, mau: str):
        self.conn, self.mau = conn, mau
        self.cau_lenh = self.tham_so = self.ke_hoach = None

    def execute(self, query, params=None):
        if self.ke_hoach is None and self.mau in query:
            self.cau_lenh, self.tham_so = query, params
            dong = self.conn.execute("EXPLAIN (ANALYZE, BUFFERS) " + query, params).fetchall()
            self.ke_hoach = "\n".join(r["QUERY PLAN"] for r in dong)
        return self.conn.execute(query, params)


def do(conn, ham, mau: str) -> BatCauLenh:
    ham(conn)  # chạy nóng (xem docstring)
    bat = BatCauLenh(conn, mau)
    ham(bat)
    if bat.ke_hoach is None:
        raise RuntimeError(f"Không bắt được câu lệnh chứa {mau!r}")
    return bat


def cach_quet(ke_hoach: str) -> str:
    """Tóm tắt các bảng nghiệp vụ được đọc bằng cách nào (quét tuần tự hay qua index nào)."""
    ra = []
    for loai, index, bang in _RE_QUET.findall(ke_hoach):
        if loai != "Bitmap Index Scan" and bang.startswith(("bien_the", "so_cai_ton", "bo_san_pham", "gia_hieu_luc")):
            ra.append(f"{loai} `{bang}`" + (f" qua `{index}`" if index else ""))
    ra += [f"Bitmap Index Scan qua `{i}`" for i in _RE_QUET_INDEX.findall(ke_hoach)]
    return "; ".join(dict.fromkeys(ra)) or "(không có)"


def song_song(ke_hoach: str) -> str:
    m = re.search(r"Workers Launched: (\d+)", ke_hoach)
    return f"có ({m.group(1)} worker)" if m else "không"


def don_dep(conn) -> None:
    """VACUUM (ANALYZE) hai bảng được đo, rồi ANALYZE cả CSDL để thống kê các bảng nhỏ đi kèm (giá, bộ sản phẩm) cũng
    mới, planner không đổi cách đọc giữa các lần chạy (xem docstring). VACUUM không chạy được trong giao dịch."""
    conn.rollback()
    conn.autocommit = True
    try:
        conn.execute("VACUUM (ANALYZE) bien_the, so_cai_ton")
        conn.execute("ANALYZE")
    finally:
        conn.autocommit = False


def thoi_gian(ke_hoach: str) -> str:
    m = re.search(r"Execution Time: ([\d.]+) ms", ke_hoach)
    return f"{float(m.group(1)):.2f} ms" if m else "?"


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--ra", type=Path, help="ghi báo cáo Markdown ra file này")
    a = p.parse_args()

    ket_qua = []  # (tên, quy mô, BatCauLenh)
    with db.connect() as conn:
        phien_ban = conn.execute("SHOW server_version").fetchone()["server_version"]
        r = conn.execute("SELECT id, vai_tro, ho_ten FROM tai_khoan WHERE vai_tro = 'CHU' ORDER BY id LIMIT 1").fetchone()
        chu = NguoiDung(id=r["id"], vai_tro=r["vai_tro"], ho_ten=r["ho_ten"])
        so_bt = conn.execute("SELECT count(*) AS n FROM bien_the").fetchone()["n"]
        so_sc = conn.execute("SELECT count(*) AS n FROM so_cai_ton").fetchone()["n"]
        bt_mot = conn.execute("SELECT id, ma_noi_bo FROM bien_the ORDER BY id LIMIT 1").fetchone()
        don_dep(conn)

        # 1. Dữ liệu hiện có
        ket_qua.append(("Tra giá `GET /api/hang-hoa/tim-kiem`", f"{so_bt} mặt hàng (dữ liệu mẫu)",
                        do(conn, lambda c: catalog.tim_kiem(c, TU_KHOA, chu), "kq.tim_kiem LIKE")))
        ket_qua.append(("Tính tồn một mặt hàng (`inventory.ton`)", f"{so_sc} dòng sổ cái (dữ liệu mẫu)",
                        do(conn, lambda c: inventory.ton(c, [bt_mot["id"]]), "v_ton_kho")))
        don_dep(conn)

        # 2. Thêm 20.000 mặt hàng (giống test_tim_kiem_20000_bien_the_duoi_1_giay), rồi ROLLBACK
        mau = conn.execute("SELECT id FROM mau_hang ORDER BY id LIMIT 1").fetchone()["id"]
        conn.execute(
            """INSERT INTO bien_the (mau_hang_id, ma_noi_bo, ten_hien_thi, loai_go, dai_mm, rong_mm)
               SELECT %s, 'TEST-' || g, 'Mẫu thử ' || (ARRAY['Giường','Tủ','Kệ','Bàn','Ghế'])[g %% 5 + 1] || ' số ' || g,
                      (ARRAY['Sồi','Mít','MDF'])[g %% 3 + 1], 1000 + (g %% 20) * 100, 500 + (g %% 10) * 100
               FROM generate_series(1, 20000) g""", (mau,))
        conn.execute("ANALYZE bien_the")
        conn.execute("SELECT gin_clean_pending_list('bien_the_tim_kiem_trgm'::regclass)")
        so_bt_lon = conn.execute("SELECT count(*) AS n FROM bien_the").fetchone()["n"]
        ket_qua.append(("Tra giá `GET /api/hang-hoa/tim-kiem`", f"{so_bt_lon} mặt hàng",
                        do(conn, lambda c: catalog.tim_kiem(c, TU_KHOA, chu), "kq.tim_kiem LIKE")))
        hai_id = [r["id"] for r in conn.execute("SELECT id FROM bien_the ORDER BY id DESC LIMIT 2")]
        ket_qua.append(("Khóa mặt hàng trước khi ghi kho (`inventory.khoa_bien_the`)", f"{so_bt_lon} mặt hàng",
                        do(conn, lambda c: inventory.khoa_bien_the(c, hai_id), "FOR UPDATE")))
        # Cùng câu tra giá, tắt truy vấn song song (chỉ trong giao dịch này) để tách chi phí khởi động worker
        conn.execute("SET LOCAL max_parallel_workers_per_gather = 0")
        ket_qua.append(("Tra giá, tắt truy vấn song song (`max_parallel_workers_per_gather = 0`)",
                        f"{so_bt_lon} mặt hàng",
                        do(conn, lambda c: catalog.tim_kiem(c, TU_KHOA, chu), "kq.tim_kiem LIKE")))
        don_dep(conn)

        # 3. Thêm 200.000 dòng sổ cái (nhiều năm bán hàng), rồi ROLLBACK
        conn.execute(
            """INSERT INTO so_cai_ton (bien_the_id, loai, so_luong, tham_chieu)
               SELECT a.ids[1 + g % array_length(a.ids, 1)], 'NHAP', 1, 'Dữ liệu giả để đo hiệu năng'
               FROM generate_series(1, 200000) g, (SELECT array_agg(id ORDER BY id) AS ids FROM bien_the) a""")
        conn.execute("ANALYZE so_cai_ton")
        so_sc_lon = conn.execute("SELECT count(*) AS n FROM so_cai_ton").fetchone()["n"]
        ket_qua.append(("Tính tồn một mặt hàng (`inventory.ton`)", f"{so_sc_lon} dòng sổ cái",
                        do(conn, lambda c: inventory.ton(c, [bt_mot["id"]]), "v_ton_kho")))
        ket_qua.append(("Tra giá `GET /api/hang-hoa/tim-kiem`", f"{so_bt} mặt hàng, {so_sc_lon} dòng sổ cái",
                        do(conn, lambda c: catalog.tim_kiem(c, TU_KHOA, chu), "kq.tim_kiem LIKE")))
        don_dep(conn)

    dong = ["# Kế hoạch truy vấn (EXPLAIN ANALYZE) của các câu SQL chính", "",
            f"Sinh bởi `backend/scripts/ke_hoach_truy_van.py` lúc {datetime.now():%d/%m/%Y %H:%M}.", "",
            f"- PostgreSQL {phien_ban}; CSDL `{settings.database_url.rsplit('/', 1)[-1]}`; "
            f"từ khóa tra giá: `{TU_KHOA}`; mặt hàng tính tồn: `{bt_mot['ma_noi_bo']}`.",
            "- Dữ liệu giả để đo (20.000 mặt hàng, 200.000 dòng sổ cái) đã ROLLBACK sau khi đo; hai bảng được "
            "VACUUM (ANALYZE) và cả CSDL được ANALYZE trước khi đo và sau mỗi lần ROLLBACK; pending list của index GIN được dọn sau khi chèn.",
            "- Mỗi câu chạy nóng một lần trước khi EXPLAIN (ANALYZE, BUFFERS); thời gian là `Execution Time` của "
            "PostgreSQL, chưa gồm mạng và Python.", "",
            "| # | Truy vấn | Quy mô | Cách đọc bảng | Song song | Thời gian thực thi |", "|---|---|---|---|---|---:|"]
    for i, (ten, quy_mo, b) in enumerate(ket_qua, 1):
        dong.append(f"| {i} | {ten} | {quy_mo} | {cach_quet(b.ke_hoach)} | {song_song(b.ke_hoach)} "
                    f"| {thoi_gian(b.ke_hoach)} |")
    dong.append("")
    da_in_sql = set()
    for i, (ten, quy_mo, b) in enumerate(ket_qua, 1):
        dong += [f"### {i}. {ten}, {quy_mo}", ""]
        if b.cau_lenh not in da_in_sql:
            da_in_sql.add(b.cau_lenh)
            sql_gon = "\n".join(x.rstrip() for x in b.cau_lenh.strip("\n").splitlines())
            dong += ["<details><summary>Câu SQL ứng dụng chạy (bắt từ mã nguồn) và tham số</summary>", "",
                     "```sql", sql_gon, "```", "", f"Tham số: `{b.tham_so}`", "", "</details>", ""]
        dong += ["```", b.ke_hoach, "```", ""]
    van_ban = "\n".join(dong)
    print(van_ban)
    if a.ra:
        a.ra.write_text(van_ban + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
