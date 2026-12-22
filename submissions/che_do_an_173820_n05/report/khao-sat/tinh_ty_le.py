"""Tính lại các tỉ lệ khảo sát dùng trong báo cáo từ file dữ liệu ẩn danh.

Chạy: python3 tinh_ty_le.py   (trong thư mục report/khao-sat)
Chỉ dùng thư viện chuẩn của Python.
"""
import csv
from collections import Counter

with open("KhaoSat_AnDanh.csv", encoding="utf-8-sig") as f:
    rows = list(csv.DictReader(f))
N = len(rows)
cols = list(rows[0].keys())
print(f"N = {N} phản hồi, thu từ {min(r['ngay'] for r in rows)} đến {max(r['ngay'] for r in rows)}")


def cau(so):
    """Tên cột của câu hỏi số `so` (câu 14 có nhiều cột nên không dùng hàm này)."""
    return next(c for c in cols if c.startswith(f"Câu {so}."))


def dem(so):
    c = Counter(r[cau(so)].strip() for r in rows)
    print(f"\n{cau(so)}")
    for k, v in c.most_common():
        print(f"  {v:2d}/{N} = {v * 100 / N:5.1f}%  {k}")
    return c


# Câu 16: thời gian sẵn sàng ghi bữa ăn mỗi ngày
c16 = dem(16)
toi_da_3_phut = sum(v for k, v in c16.items() if k.startswith("Dưới 1 phút") or k.startswith("1–3 phút") or k.startswith("1-3 phút"))
print(f"  => Tối đa 3 phút: {toi_da_3_phut}/{N} = {toi_da_3_phut * 100 / N:.1f}%")

# Câu 10: hiện có theo dõi lượng ăn không
c10 = dem(10)
khong = sum(v for k, v in c10.items() if k.startswith("Chưa bao giờ") or k.startswith("Đã từng"))
print(f"  => Hiện không theo dõi (chưa bao giờ + đã bỏ): {khong}/{N} = {khong * 100 / N:.1f}%")

# Câu 18: nền tảng mong muốn
c18 = dem(18)
dt = sum(v for k, v in c18.items() if "di động" in k.lower())
print(f"  => Có dùng trên điện thoại: {dt}/{N} = {dt * 100 / N:.1f}%")
