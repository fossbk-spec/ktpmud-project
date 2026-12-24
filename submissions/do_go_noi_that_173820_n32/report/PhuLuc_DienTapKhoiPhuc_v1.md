# Diễn tập sao lưu và khôi phục CSDL

Sinh bởi `src/backend/scripts/dien_tap_khoi_phuc.py`. Script chỉ đọc CSDL nguồn; mọi thao tác ghi diễn ra trên CSDL khôi phục thử.

- Thời điểm chạy: 2026-12-20 02:49:06
- CSDL nguồn: `khanhvan_bang_chung` (PostgreSQL 17.12); công cụ: `pg_dump (PostgreSQL) 17.12`
- CSDL khôi phục thử: `khanhvan_bang_chung_khoi_phuc_thu` (tạo mới, xóa khi xong)

### Bước 1. Sao lưu
```
pg_dump -Fc -h localhost -U khanhvan -d khanhvan_bang_chung -f khanhvan_bang_chung.dump
```
Xong trong **0.38 giây**, file 153 KB; nguồn có 35 bảng, 563 dòng.

### Bước 2. Khôi phục sang CSDL mới (tình huống hỏng máy, dựng lại máy khác)
```
createdb khanhvan_bang_chung_khoi_phuc_thu
pg_restore --no-owner -h localhost -U khanhvan -d khanhvan_bang_chung_khoi_phuc_thu khanhvan_bang_chung.dump
```
Mã thoát **0**, thời gian **0.75 giây**.

### Bước 3. Đối chiếu bản khôi phục với nguồn
| Bảng | Số dòng nguồn | Số dòng khôi phục | Nội dung (MD5) |
|---|---:|---:|---|
| `bang_chung_tien` | 1 | 1 | khớp |
| `bao_gia` | 0 | 0 | khớp |
| `bien_the` | 41 | 41 | khớp |
| `bo_dem_ma` | 4 | 4 | khớp |
| `bo_san_pham` | 3 | 3 | khớp |
| `canh_bao_ton` | 0 | 0 | khớp |
| `cau_hinh_he_thong` | 0 | 0 | khớp |
| `chi_tra_xuong` | 0 | 0 | khớp |
| `cong_thuc_gia` | 6 | 6 | khớp |
| `dang_ky_day` | 0 | 0 | khớp |
| `don_hang` | 4 | 4 | khớp |
| `dong_bao_gia` | 0 | 0 | khớp |
| `dong_don` | 4 | 4 | khớp |
| `gia_hieu_luc` | 105 | 105 | khớp |
| `giao_dich_nh` | 1 | 1 | khớp |
| `he_so_go` | 9 | 9 | khớp |
| `hoa_don_dt` | 1 | 1 | khớp |
| `khach_hang` | 4 | 4 | khớp |
| `lo_nhap` | 35 | 35 | khớp |
| `loai_hang` | 5 | 5 | khớp |
| `ma_xuong` | 41 | 41 | khớp |
| `mau_hang` | 33 | 33 | khớp |
| `nha_cung_cap` | 5 | 5 | khớp |
| `nhat_ky` | 172 | 172 | khớp |
| `phieu_ban_hang` | 1 | 1 | khớp |
| `phieu_nhap` | 8 | 8 | khớp |
| `schema_migrations` | 8 | 8 | khớp |
| `so_cai_ton` | 44 | 44 | khớp |
| `tai_khoan` | 3 | 3 | khớp |
| `thanh_phan_bo` | 6 | 6 | khớp |
| `thanh_toan` | 3 | 3 | khớp |
| `thiet_bi` | 2 | 2 | khớp |
| `thong_bao` | 2 | 2 | khớp |
| `tu_dong_nghia` | 11 | 11 | khớp |
| `yeu_cau_duyet` | 1 | 1 | khớp |

- Sequence (bộ sinh id): khớp cả 29
- Trigger: nguồn 11, khôi phục 11; index: nguồn 68, khôi phục 68
- Tồn kho tính từ sổ cái (`v_ton_kho`): khớp
- Chuỗi băm nhật ký (`kiem_tra_chuoi_nhat_ky()`): 0 dòng đứt/sai
- Thử UPDATE sổ cái trên bản khôi phục: bị chặn, SQLSTATE KV001
- **Kết luận bước 2–3: KHÔI PHỤC ĐÚNG**

### Bước 4. Đúng lệnh khôi phục trong hướng dẫn, đè lên CSDL đã có dữ liệu mới hơn bản sao lưu
Trước khi chạy, ghi thêm 1 dòng `DIEU_CHINH` vào bản khôi phục (giả lập giao dịch phát sinh sau lần sao lưu).
```
pg_restore --clean --no-owner -h localhost -U khanhvan -d khanhvan_bang_chung_khoi_phuc_thu khanhvan_bang_chung.dump
```
Mã thoát **0**, thời gian **0.97 giây**.
- So với nguồn: khớp toàn bộ; dòng phát sinh sau sao lưu đã mất (đúng như dự kiến: đó là phần dữ liệu trong khoảng RPO)
