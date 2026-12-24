"""Bản sao lưu phải khôi phục được (xem scripts/dien_tap_khoi_phuc.py và migration 008).

pg_restore chạy với search_path rỗng. Cột sinh của tu_dong_nghia gọi f_chuan_hoa; trước migration 008 hàm này gọi
f_unaccent không ghi schema, nên khôi phục báo lỗi và mất trắng bảng tu_dong_nghia (tra giá và sửa mặt hàng hỏng
theo). Test này dựng lại đúng điều kiện đó mà không cần pg_dump.
"""


def test_chuan_hoa_khong_phu_thuoc_search_path(conn):
    conn.execute("SET LOCAL search_path = ''")
    assert conn.execute("SELECT public.f_chuan_hoa('Tủ  Áo   Gỗ Đỏ') AS x").fetchone()["x"] == "tu ao go do"


def test_cot_sinh_tu_dong_nghia_ghi_duoc_khi_search_path_rong(conn):
    conn.execute("SET LOCAL search_path = ''")
    r = conn.execute("INSERT INTO public.tu_dong_nghia (tu_khoa, tu_chuan) VALUES ('Kệ  TV thử', 'Kệ tivi thử') "
                     "RETURNING tu_khoa_cn, tu_chuan_cn").fetchone()
    assert (r["tu_khoa_cn"], r["tu_chuan_cn"]) == ("ke tv thu", "ke tivi thu")
