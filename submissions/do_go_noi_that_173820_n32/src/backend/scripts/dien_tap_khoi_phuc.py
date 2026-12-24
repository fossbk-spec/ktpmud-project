"""Diễn tập sao lưu và khôi phục CSDL (bằng chứng câu 8). Chạy trong backend/:

    python scripts/dien_tap_khoi_phuc.py [--nguon URL] [--pg-bin THU_MUC] [--ra bao_cao.md] [--giu]

1. pg_dump -Fc CSDL nguồn (chỉ đọc, như hướng dẫn sao lưu hằng ngày).
2. Tạo CSDL MỚI <nguồn>_khoi_phuc_thu rồi pg_restore vào đó (tình huống mất máy, dựng lại trên máy mới).
3. So từng bảng giữa nguồn và bản khôi phục: số dòng và mã băm MD5 của toàn bộ nội dung bảng.
   Kiểm tra thêm: chuỗi băm nhật ký, giá trị sequence, số trigger/index, trigger chặn sửa sổ cái còn hoạt động.
4. Ghi thêm một dòng vào bản khôi phục (giả lập dữ liệu phát sinh SAU lần sao lưu), rồi chạy đúng lệnh khôi phục
   trong HUONG_DAN_DEPLOY_CLOUDFLARE.md (pg_restore --clean --no-owner) đè lên nó và so lại với nguồn.
5. Xóa CSDL thử và file sao lưu (trừ khi có --giu).

Script không bao giờ ghi vào CSDL nguồn: chỉ pg_dump và SELECT.
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urlparse, urlunparse

import psycopg
from psycopg import sql

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import db  # noqa: E402
from app.config import settings  # noqa: E402

PG_BIN_WINDOWS = Path(r"C:\Program Files\PostgreSQL\17\bin")


def cong_cu(pg_bin: Path | None, ten: str) -> str:
    if pg_bin:
        duong_dan = pg_bin / (ten + (".exe" if os.name == "nt" else ""))
        if duong_dan.is_file():
            return str(duong_dan)
    tim = shutil.which(ten)
    if not tim:
        sys.exit(f"Không tìm thấy {ten}: cài PostgreSQL client hoặc truyền --pg-bin")
    return tim


def doi_ten_db(url: str, ten_db: str) -> str:
    u = urlparse(url)
    return urlunparse(u._replace(path="/" + ten_db))


def tham_so_ket_noi(url: str) -> tuple[list[str], dict]:
    u = urlparse(url)
    env = {**os.environ, "PGPASSWORD": u.password or ""}
    return ["-h", u.hostname or "localhost", "-p", str(u.port or 5432), "-U", u.username], env


def chay(lenh: list[str], env: dict) -> tuple[float, int, str]:
    bat_dau = time.perf_counter()
    kq = subprocess.run(lenh, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return time.perf_counter() - bat_dau, kq.returncode, (kq.stdout + kq.stderr).strip()


def anh_chup(url: str) -> dict:
    """Số dòng + MD5 nội dung của mọi bảng, cùng vài thông tin cấu trúc."""
    with db.connect(url) as c:
        bang = [r["tablename"] for r in c.execute(
            "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename")]
        noi_dung = {}
        for t in bang:
            r = c.execute(sql.SQL(
                "SELECT count(*) AS n, md5(COALESCE(string_agg(x::text, E'\\n' ORDER BY x::text), '')) AS h "
                "FROM public.{} x").format(sql.Identifier(t))).fetchone()
            noi_dung[t] = (r["n"], r["h"])
        return {
            "bang": noi_dung,
            "sequence": {r["sequencename"]: r["last_value"] for r in c.execute(
                "SELECT sequencename, last_value FROM pg_sequences WHERE schemaname = 'public'")},
            "so_trigger": c.execute("SELECT count(*) AS n FROM pg_trigger t JOIN pg_class k ON k.oid = t.tgrelid "
                                    "JOIN pg_namespace s ON s.oid = k.relnamespace "
                                    "WHERE NOT t.tgisinternal AND s.nspname = 'public'").fetchone()["n"],
            "so_index": c.execute("SELECT count(*) AS n FROM pg_indexes WHERE schemaname = 'public'").fetchone()["n"],
            "ton_kho": c.execute("SELECT md5(string_agg(t::text, ',' ORDER BY bien_the_id)) AS h "
                                 "FROM v_ton_kho t").fetchone()["h"],
        }


def kiem_tra_bao_ve(url: str) -> dict:
    with db.connect(url) as c:
        dut = c.execute("SELECT count(*) AS n FROM kiem_tra_chuoi_nhat_ky()").fetchone()["n"]
        try:
            c.execute("UPDATE so_cai_ton SET so_luong = so_luong WHERE id = (SELECT min(id) FROM so_cai_ton)")
            chan = "KHÔNG chặn (trigger mất!)"
        except psycopg.Error as e:
            chan = f"bị chặn, SQLSTATE {e.sqlstate}"
        c.rollback()
    return {"dong_nhat_ky_dut": dut, "sua_so_cai": chan}


def so_sanh(a: dict, b: dict) -> list[str]:
    lech = []
    for t in sorted(set(a["bang"]) | set(b["bang"])):
        if a["bang"].get(t) != b["bang"].get(t):
            lech.append(f"bảng {t}: nguồn {a['bang'].get(t)} ≠ khôi phục {b['bang'].get(t)}")
    for k in ("sequence", "so_trigger", "so_index", "ton_kho"):
        if a[k] != b[k]:
            lech.append(f"{k}: nguồn {a[k]} ≠ khôi phục {b[k]}")
    return lech


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--nguon", default=settings.database_url, help="CSDL cần sao lưu (mặc định DATABASE_URL)")
    p.add_argument("--pg-bin", type=Path, default=PG_BIN_WINDOWS if PG_BIN_WINDOWS.is_dir() else None)
    p.add_argument("--ra", type=Path, help="ghi báo cáo Markdown ra file này")
    p.add_argument("--giu", action="store_true", help="giữ lại CSDL thử và file sao lưu")
    a = p.parse_args()

    ten_nguon = urlparse(a.nguon).path.lstrip("/")
    ten_dich = f"{ten_nguon}_khoi_phuc_thu"
    url_dich = doi_ten_db(a.nguon, ten_dich)
    if ten_dich == ten_nguon:
        sys.exit("CSDL đích trùng CSDL nguồn: dừng")
    ket_noi, env = tham_so_ket_noi(a.nguon)
    pg_dump, pg_restore = cong_cu(a.pg_bin, "pg_dump"), cong_cu(a.pg_bin, "pg_restore")
    thu_muc = Path(tempfile.mkdtemp(prefix="khanhvan-sao-luu-"))
    tep = thu_muc / f"{ten_nguon}.dump"
    dong = []

    def ghi(s=""):
        print(s)
        dong.append(s)

    phien_ban = subprocess.run([pg_dump, "--version"], capture_output=True, text=True).stdout.strip()
    with db.connect(a.nguon) as c:
        may_chu = c.execute("SHOW server_version").fetchone()["server_version"]
    ghi("# Diễn tập sao lưu và khôi phục CSDL")
    ghi()
    ghi("Sinh bởi `backend/scripts/dien_tap_khoi_phuc.py`. Script chỉ đọc CSDL nguồn; mọi thao tác ghi diễn ra trên "
        "CSDL khôi phục thử.")
    ghi()
    ghi(f"- Thời điểm chạy: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    ghi(f"- CSDL nguồn: `{ten_nguon}` (PostgreSQL {may_chu}); công cụ: `{phien_ban}`")
    ghi(f"- CSDL khôi phục thử: `{ten_dich}` (tạo mới, xóa khi xong)")
    ghi()

    truoc = anh_chup(a.nguon)
    tong_dong = sum(n for n, _ in truoc["bang"].values())

    # 1. Sao lưu
    t_dump, ma, ra = chay([pg_dump, "-Fc", *ket_noi, "-d", ten_nguon, "-f", str(tep)], env)
    if ma != 0:
        ghi(f"pg_dump LỖI (mã {ma}):\n```\n{ra}\n```")
        return 1
    ghi("### Bước 1. Sao lưu")
    ghi(f"```\npg_dump -Fc -h localhost -U {urlparse(a.nguon).username} -d {ten_nguon} -f {tep.name}\n```")
    ghi(f"Xong trong **{t_dump:.2f} giây**, file {tep.stat().st_size / 1024:.0f} KB; "
        f"nguồn có {len(truoc['bang'])} bảng, {tong_dong} dòng.")
    ghi()

    # 2. Khôi phục vào CSDL mới
    with psycopg.connect(doi_ten_db(a.nguon, "postgres"), autocommit=True) as c:
        c.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(ten_dich)))
        c.execute(sql.SQL("CREATE DATABASE {} TEMPLATE template0 ENCODING 'UTF8'").format(sql.Identifier(ten_dich)))
    t_restore, ma, ra = chay([pg_restore, "--no-owner", *ket_noi, "-d", ten_dich, str(tep)], env)
    ghi("### Bước 2. Khôi phục sang CSDL mới (tình huống hỏng máy, dựng lại máy khác)")
    ghi(f"```\ncreatedb {ten_dich}\npg_restore --no-owner -h localhost -U {urlparse(a.nguon).username} "
        f"-d {ten_dich} {tep.name}\n```")
    ghi(f"Mã thoát **{ma}**, thời gian **{t_restore:.2f} giây**." + ("" if ma == 0 else " Thông báo của pg_restore:"))
    if ra:
        ghi(f"```\n{ra}\n```")
    ghi()

    sau = anh_chup(url_dich)
    lech = so_sanh(truoc, sau)
    bv = kiem_tra_bao_ve(url_dich)
    ghi("### Bước 3. Đối chiếu bản khôi phục với nguồn")
    ghi("| Bảng | Số dòng nguồn | Số dòng khôi phục | Nội dung (MD5) |")
    ghi("|---|---:|---:|---|")
    for t in sorted(truoc["bang"]):
        n1, h1 = truoc["bang"][t]
        n2, h2 = sau["bang"].get(t, (None, None))
        ghi(f"| `{t}` | {n1} | {n2} | {'khớp' if h1 == h2 else '**LỆCH**'} |")
    ghi()
    ghi(f"- Sequence (bộ sinh id): {'khớp cả ' + str(len(truoc['sequence'])) if truoc['sequence'] == sau['sequence'] else '**LỆCH**'}")
    ghi(f"- Trigger: nguồn {truoc['so_trigger']}, khôi phục {sau['so_trigger']}; "
        f"index: nguồn {truoc['so_index']}, khôi phục {sau['so_index']}")
    ghi(f"- Tồn kho tính từ sổ cái (`v_ton_kho`): {'khớp' if truoc['ton_kho'] == sau['ton_kho'] else '**LỆCH**'}")
    ghi(f"- Chuỗi băm nhật ký (`kiem_tra_chuoi_nhat_ky()`): {bv['dong_nhat_ky_dut']} dòng đứt/sai")
    ghi(f"- Thử UPDATE sổ cái trên bản khôi phục: {bv['sua_so_cai']}")
    ghi(f"- **Kết luận bước 2–3: {'KHÔI PHỤC ĐÚNG' if not lech and ma == 0 else 'CÓ SAI LỆCH'}**")
    for x in lech:
        ghi(f"  - {x}")
    ghi()

    # 4. Đúng lệnh trong hướng dẫn: khôi phục đè lên CSDL đang có dữ liệu mới hơn bản sao lưu
    with db.connect(url_dich) as c:
        bt = c.execute("SELECT id FROM bien_the ORDER BY id LIMIT 1").fetchone()["id"]
        c.execute("INSERT INTO so_cai_ton (bien_the_id, loai, so_luong, ly_do) "
                  "VALUES (%s, 'DIEU_CHINH', 1, 'Phát sinh sau lần sao lưu')", (bt,))
        c.commit()
    t_clean, ma2, ra2 = chay([pg_restore, "--clean", "--no-owner", *ket_noi, "-d", ten_dich, str(tep)], env)
    sau2 = anh_chup(url_dich)
    lech2 = so_sanh(truoc, sau2)
    ghi("### Bước 4. Đúng lệnh khôi phục trong hướng dẫn, đè lên CSDL đã có dữ liệu mới hơn bản sao lưu")
    ghi("Trước khi chạy, ghi thêm 1 dòng `DIEU_CHINH` vào bản khôi phục (giả lập giao dịch phát sinh sau lần sao lưu).")
    ghi(f"```\npg_restore --clean --no-owner -h localhost -U {urlparse(a.nguon).username} -d {ten_dich} {tep.name}\n```")
    ghi(f"Mã thoát **{ma2}**, thời gian **{t_clean:.2f} giây**." + ("" if ma2 == 0 else " Thông báo của pg_restore:"))
    if ra2:
        ghi(f"```\n{ra2}\n```")
    ghi(f"- So với nguồn: {'khớp toàn bộ' if not lech2 else 'CÓ SAI LỆCH'}; dòng phát sinh sau sao lưu "
        f"{'đã mất (đúng như dự kiến: đó là phần dữ liệu trong khoảng RPO)' if not lech2 else 'xem chi tiết'}")
    for x in lech2:
        ghi(f"  - {x}")

    if not a.giu:
        with psycopg.connect(doi_ten_db(a.nguon, "postgres"), autocommit=True) as c:
            c.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(ten_dich)))
        shutil.rmtree(thu_muc, ignore_errors=True)
    if a.ra:
        a.ra.write_text("\n".join(dong) + "\n", encoding="utf-8")
    return 0 if (not lech and ma == 0 and not lech2 and ma2 == 0) else 2


if __name__ == "__main__":
    sys.exit(main())
