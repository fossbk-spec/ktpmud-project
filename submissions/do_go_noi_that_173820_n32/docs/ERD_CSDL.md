# ERD mức logic — CSDL Nội thất Khanh Vân

Sinh tự động từ CSDL PostgreSQL dựng bằng `src/database/migrations/001…008` (đọc `information_schema` và `pg_constraint`),
nên khớp đúng schema của bài nộp. Có 34 bảng (không tính `schema_migrations`), 48 khóa ngoại.

**Cách đọc bản số** (ký hiệu chân chim của Mermaid):

- Phía bảng cha: `||` = đúng 1 (cột FK `NOT NULL`); `|o` = 0 hoặc 1 (cột FK cho phép `NULL`).
- Phía bảng con: `o{` = 0..N; `o|` = 0..1 (cột FK có `UNIQUE`, ví dụ mỗi đơn có tối đa 1 hóa đơn điện tử).
- Nhãn trên đường nối là cột khóa ngoại. PK = khóa chính, FK = khóa ngoại, UK = duy nhất.
- Mỗi sơ đồ vẽ đủ cột của các bảng trong nhóm; bảng của nhóm khác chỉ hiện khóa chính.
- `nhat_ky` có FK tới người thực hiện và thiết bị, nhưng đối tượng bị tác động (đơn, mặt hàng, tài khoản…) ghi bằng cặp
  `thuc_the` + `thuc_the_id` và cố ý không có FK, vì một FK chỉ trỏ được tới một bảng.
- Ràng buộc không thể hiện được trên ERD (CHECK, trigger chặn sửa sổ cái, unique index một phần) nằm ở
  `src/database/migrations/001_schema.sql` và `002_triggers.sql`.

## Danh mục, giá


```mermaid
erDiagram
    loai_hang {
        int4 id PK
        text ma UK
        text ten
        jsonb thuoc_tinh_mau
        text don_vi_tinh
    }
    mau_hang {
        int4 id PK
        int4 loai_hang_id FK
        text ten
        text anh_url
        text mo_ta
        jsonb thuoc_tinh
        timestamptz tao_luc
    }
    bien_the {
        int4 id PK
        int4 mau_hang_id FK
        text ma_noi_bo UK
        text ten_hien_thi
        text loai_go FK
        int4 dai_mm
        int4 rong_mm
        int4 cao_mm
        text mau_sac
        bool dat_theo_kich_thuoc
        jsonb thuoc_tinh
        int4 ton_toi_thieu
        bool dang_ban
        text tim_kiem
        timestamptz tao_luc
        text hoan_thien
        text kieu_dang
        text vat_lieu_phu
        text xuat_xu
        int4 khoi_luong_kg
        int4 bao_hanh_thang
        text don_vi_tinh
        text mo_ta
        text anh_url
        timestamptz cap_nhat_luc
    }
    he_so_go {
        text loai_go PK
        int4 he_so_phan_nghin
    }
    cong_thuc_gia {
        int4 id PK
        int4 bien_the_id FK,UK
        text kieu
        int8 don_gia
        int8 phu_phi
        jsonb bac_gia
        int4 kich_thuoc_min_mm
        int4 kich_thuoc_max_mm
        int4 ty_le_gia_von_phan_nghin
        int4 ty_le_gia_san_phan_nghin
    }
    gia_hieu_luc {
        int8 id PK
        int4 bien_the_id FK
        text loai_gia
        text nhom_khach
        int8 so_tien
        timestamptz tu_ngay
        timestamptz den_ngay
        int4 nguoi_dat_id FK
        text ghi_chu
    }
    bo_san_pham {
        int4 id PK
        text ma UK
        text ten
        text mo_ta
        int8 gia_niem_yet
        int8 gia_san
        bool dang_ban
        text tim_kiem
        text anh_url
    }
    thanh_phan_bo {
        int4 bo_san_pham_id PK,FK
        int4 bien_the_id PK,FK
        int4 so_luong
    }
    tu_dong_nghia {
        int4 id PK
        text tu_khoa
        text tu_chuan
        text tu_khoa_cn UK
        text tu_chuan_cn
    }
    canh_bao_ton {
        int4 bien_the_id PK,FK
    }
    dong_bao_gia {
        int4 id PK
    }
    dong_don {
        int8 id PK
    }
    lo_nhap {
        int4 id PK
    }
    ma_xuong {
        int4 id PK
    }
    so_cai_ton {
        int8 id PK
    }
    tai_khoan {
        int4 id PK
    }
    he_so_go |o--o{ bien_the : "loai_go"
    mau_hang ||--o{ bien_the : "mau_hang_id"
    bien_the ||--o| canh_bao_ton : "bien_the_id"
    bien_the ||--o| cong_thuc_gia : "bien_the_id"
    bien_the |o--o{ dong_bao_gia : "bien_the_id"
    bo_san_pham |o--o{ dong_bao_gia : "bo_san_pham_id"
    bien_the |o--o{ dong_don : "bien_the_id"
    bo_san_pham |o--o{ dong_don : "bo_san_pham_id"
    bien_the ||--o{ gia_hieu_luc : "bien_the_id"
    tai_khoan |o--o{ gia_hieu_luc : "nguoi_dat_id"
    bien_the ||--o{ lo_nhap : "bien_the_id"
    bien_the ||--o{ ma_xuong : "bien_the_id"
    loai_hang ||--o{ mau_hang : "loai_hang_id"
    bien_the ||--o{ so_cai_ton : "bien_the_id"
    bien_the ||--o{ thanh_phan_bo : "bien_the_id"
    bo_san_pham ||--o{ thanh_phan_bo : "bo_san_pham_id"
```

## Kho, xưởng


```mermaid
erDiagram
    nha_cung_cap {
        int4 id PK
        text ma UK
        text ten
        text lien_he
        text so_dien_thoai
        text loai_hang
        int8 so_du_cong_no
        int4 han_thanh_toan_ngay
        text dia_chi
        text ma_so_thue
        text ghi_chu
        timestamptz tao_luc
    }
    ma_xuong {
        int4 id PK
        int4 bien_the_id FK
        int4 nha_cung_cap_id FK
        text ma_hang_xuong
        int8 gia_nhap
        int4 so_ngay_giao
        int4 uu_tien
    }
    phieu_nhap {
        int4 id PK
        text ma UK
        int4 nha_cung_cap_id FK
        timestamptz ngay_nhap
        int4 nguoi_lap_id FK
        int8 tong_tien
        text anh_chung_tu_url
        text ghi_chu
    }
    lo_nhap {
        int4 id PK
        int4 phieu_nhap_id FK
        int4 bien_the_id FK
        int4 so_luong
        int8 gia_von_don_vi
    }
    chi_tra_xuong {
        int4 id PK
        int4 nha_cung_cap_id FK
        int8 so_tien
        int4 nguoi_chi_id FK
        text ghi_chu
        timestamptz thoi_diem
    }
    so_cai_ton {
        int8 id PK
        int4 bien_the_id FK
        text loai
        int4 so_luong
        int8 don_hang_id FK
        int4 phieu_nhap_id FK
        text tham_chieu
        text ly_do
        timestamptz het_han_luc
        int4 nguoi_thuc_hien_id FK
        timestamptz thoi_diem
    }
    canh_bao_ton {
        int4 bien_the_id PK,FK
        timestamptz canh_bao_luc
    }
    bien_the {
        int4 id PK
    }
    don_hang {
        int8 id PK
    }
    tai_khoan {
        int4 id PK
    }
    bien_the ||--o| canh_bao_ton : "bien_the_id"
    tai_khoan ||--o{ chi_tra_xuong : "nguoi_chi_id"
    nha_cung_cap ||--o{ chi_tra_xuong : "nha_cung_cap_id"
    bien_the ||--o{ lo_nhap : "bien_the_id"
    phieu_nhap ||--o{ lo_nhap : "phieu_nhap_id"
    bien_the ||--o{ ma_xuong : "bien_the_id"
    nha_cung_cap ||--o{ ma_xuong : "nha_cung_cap_id"
    tai_khoan ||--o{ phieu_nhap : "nguoi_lap_id"
    nha_cung_cap ||--o{ phieu_nhap : "nha_cung_cap_id"
    bien_the ||--o{ so_cai_ton : "bien_the_id"
    don_hang |o--o{ so_cai_ton : "don_hang_id"
    tai_khoan |o--o{ so_cai_ton : "nguoi_thuc_hien_id"
    phieu_nhap |o--o{ so_cai_ton : "phieu_nhap_id"
```

## Bán hàng


```mermaid
erDiagram
    khach_hang {
        int4 id PK
        text ten
        text so_dien_thoai
        text ma_so_thue
        text email
        text dia_chi
        text nhom_khach
        int8 du_no
        timestamptz tao_luc
    }
    bao_gia {
        int4 id PK
        text ma UK
        int4 khach_hang_id FK
        int4 nguoi_lap_id FK
        int8 tong_tien
        text ma_chia_se UK
        timestamptz tao_luc
        timestamptz het_han_luc
        text ghi_chu
    }
    dong_bao_gia {
        int4 id PK
        int4 bao_gia_id FK
        int4 bien_the_id FK
        int4 bo_san_pham_id FK
        text mo_ta
        int4 so_luong
        int8 don_gia_chup
        text kieu_cong_thuc
        jsonb tham_so
        int8 thanh_tien
    }
    don_hang {
        int8 id PK
        text ma UK
        int4 khach_hang_id FK
        int4 bao_gia_id FK
        int4 nguoi_lap_id FK
        text kenh
        text trang_thai
        text trang_thai_giao
        int8 tong_tien
        int8 da_thu
        int8 giam_tru
        timestamptz giu_cho_den
        bool can_hoa_don
        uuid idempotency_key UK
        text ghi_chu
        timestamptz tao_luc
        timestamptz cap_nhat_luc
    }
    dong_don {
        int8 id PK
        int8 don_hang_id FK
        int4 bien_the_id FK
        int4 bo_san_pham_id FK
        text mo_ta
        int4 so_luong
        int8 don_gia_ban
        int8 gia_niem_yet_chup
        int8 gia_san_chup
        int8 gia_von_chup
        text kieu_cong_thuc
        jsonb tham_so
        int8 thanh_tien
        bool dat_rieng
        bool da_xuat
    }
    yeu_cau_duyet {
        int4 id PK
        int8 don_hang_id FK
        text loai
        jsonb noi_dung
        text trang_thai
        int4 nguoi_yeu_cau_id FK
        int4 nguoi_duyet_id FK
        text ly_do
        timestamptz tao_luc
        timestamptz duyet_luc
    }
    bo_dem_ma {
        text tien_to PK
        date ngay PK
        int4 so
    }
    bien_the {
        int4 id PK
    }
    bo_san_pham {
        int4 id PK
    }
    giao_dich_nh {
        int8 id PK
    }
    hoa_don_dt {
        int4 id PK
    }
    phieu_ban_hang {
        int4 id PK
    }
    so_cai_ton {
        int8 id PK
    }
    tai_khoan {
        int4 id PK
    }
    thanh_toan {
        int8 id PK
    }
    khach_hang |o--o{ bao_gia : "khach_hang_id"
    tai_khoan ||--o{ bao_gia : "nguoi_lap_id"
    bao_gia |o--o{ don_hang : "bao_gia_id"
    khach_hang |o--o{ don_hang : "khach_hang_id"
    tai_khoan ||--o{ don_hang : "nguoi_lap_id"
    bao_gia ||--o{ dong_bao_gia : "bao_gia_id"
    bien_the |o--o{ dong_bao_gia : "bien_the_id"
    bo_san_pham |o--o{ dong_bao_gia : "bo_san_pham_id"
    bien_the |o--o{ dong_don : "bien_the_id"
    bo_san_pham |o--o{ dong_don : "bo_san_pham_id"
    don_hang ||--o{ dong_don : "don_hang_id"
    don_hang |o--o{ giao_dich_nh : "don_hang_id"
    don_hang ||--o| hoa_don_dt : "don_hang_id"
    don_hang ||--o| phieu_ban_hang : "don_hang_id"
    don_hang |o--o{ so_cai_ton : "don_hang_id"
    don_hang ||--o{ thanh_toan : "don_hang_id"
    don_hang ||--o{ yeu_cau_duyet : "don_hang_id"
    tai_khoan |o--o{ yeu_cau_duyet : "nguoi_duyet_id"
    tai_khoan ||--o{ yeu_cau_duyet : "nguoi_yeu_cau_id"
```

## Thanh toán, hóa đơn

```mermaid
erDiagram
    giao_dich_nh {
        int8 id PK
        text nguon
        text ma_giao_dich
        int8 so_tien
        text noi_dung
        text ngan_hang
        timestamptz thoi_diem_nh
        bpchar ma_bam UK
        int4 thiet_bi_id FK
        int8 don_hang_id FK
        text trang_thai
        text ghi_chu
        jsonb du_lieu_goc
        timestamptz nhan_luc
    }
    thanh_toan {
        int8 id PK
        int8 don_hang_id FK
        text loai
        text phuong_thuc
        int8 so_tien
        bool xac_nhan_tay
        int8 giao_dich_nh_id FK,UK
        bool da_doi_soat
        int4 nguoi_ghi_nhan_id FK
        timestamptz thoi_diem
    }
    bang_chung_tien {
        int8 id PK
        int8 thanh_toan_id FK
        text kieu
        text gia_tri
        int4 nguoi_tao_id FK
        timestamptz tao_luc
    }
    phieu_ban_hang {
        int4 id PK
        int8 don_hang_id FK,UK
        text so_phieu UK
        jsonb noi_dung
        int4 so_lan_in
        timestamptz tao_luc
    }
    hoa_don_dt {
        int4 id PK
        int8 don_hang_id FK,UK
        text trang_thai
        text nha_cung_cap_hddt
        text ten_nguoi_mua
        text ma_so_thue
        text dia_chi
        text email
        text ky_hieu
        text so_hoa_don
        text link_pdf
        text link_xml
        int4 so_lan_thu
        timestamptz lan_thu_tiep
        text loi_cuoi
        timestamptz tao_luc
        timestamptz xuat_luc
    }
    don_hang {
        int8 id PK
    }
    tai_khoan {
        int4 id PK
    }
    thiet_bi {
        int4 id PK
    }
    tai_khoan |o--o{ bang_chung_tien : "nguoi_tao_id"
    thanh_toan ||--o{ bang_chung_tien : "thanh_toan_id"
    don_hang |o--o{ giao_dich_nh : "don_hang_id"
    thiet_bi |o--o{ giao_dich_nh : "thiet_bi_id"
    don_hang ||--o| hoa_don_dt : "don_hang_id"
    don_hang ||--o| phieu_ban_hang : "don_hang_id"
    don_hang ||--o{ thanh_toan : "don_hang_id"
    giao_dich_nh |o--o| thanh_toan : "giao_dich_nh_id"
    tai_khoan |o--o{ thanh_toan : "nguoi_ghi_nhan_id"
```

## Người dùng, thiết bị, thông báo, kiểm toán

```mermaid
erDiagram
    tai_khoan {
        int4 id PK
        text ten_dang_nhap UK
        text ho_ten
        text vai_tro
        text mat_khau_hash
        bool kich_hoat
        timestamptz tao_luc
    }
    thiet_bi {
        int4 id PK
        text ten
        text loai
        text trang_thai
        text ma_ghep_hash
        timestamptz ma_ghep_het_han
        text khoa_ky
        timestamptz lan_bao_song
        int4 chu_so_huu_id FK
        timestamptz tao_luc
    }
    thong_bao {
        int8 id PK
        text kenh
        text nguoi_nhan
        text tieu_de
        text noi_dung
        text trang_thai
        int4 so_lan_thu
        timestamptz lan_thu_tiep
        text loi_cuoi
        timestamptz tao_luc
        jsonb du_lieu
    }
    dang_ky_day {
        int8 id PK
        int4 tai_khoan_id FK
        text endpoint UK
        text p256dh
        text auth
        text thiet_bi
        timestamptz tao_luc
        timestamptz cap_nhat_luc
    }
    cau_hinh_he_thong {
        text khoa PK
        text gia_tri
        timestamptz tao_luc
    }
    nhat_ky {
        int8 id PK
        timestamptz thoi_diem
        int4 nguoi_thuc_hien_id FK
        text ten_nguoi_thuc_hien
        text hanh_dong
        text thuc_the
        text thuc_the_id
        jsonb du_lieu_truoc
        jsonb du_lieu_sau
        int4 thiet_bi_id FK
        bpchar prev_hash
        bpchar current_hash UK
    }
    bang_chung_tien {
        int8 id PK
    }
    bao_gia {
        int4 id PK
    }
    chi_tra_xuong {
        int4 id PK
    }
    don_hang {
        int8 id PK
    }
    gia_hieu_luc {
        int8 id PK
    }
    giao_dich_nh {
        int8 id PK
    }
    phieu_nhap {
        int4 id PK
    }
    so_cai_ton {
        int8 id PK
    }
    thanh_toan {
        int8 id PK
    }
    yeu_cau_duyet {
        int4 id PK
    }
    tai_khoan |o--o{ bang_chung_tien : "nguoi_tao_id"
    tai_khoan ||--o{ bao_gia : "nguoi_lap_id"
    tai_khoan ||--o{ chi_tra_xuong : "nguoi_chi_id"
    tai_khoan ||--o{ dang_ky_day : "tai_khoan_id"
    tai_khoan ||--o{ don_hang : "nguoi_lap_id"
    tai_khoan |o--o{ gia_hieu_luc : "nguoi_dat_id"
    thiet_bi |o--o{ giao_dich_nh : "thiet_bi_id"
    tai_khoan |o--o{ nhat_ky : "nguoi_thuc_hien_id"
    thiet_bi |o--o{ nhat_ky : "thiet_bi_id"
    tai_khoan ||--o{ phieu_nhap : "nguoi_lap_id"
    tai_khoan |o--o{ so_cai_ton : "nguoi_thuc_hien_id"
    tai_khoan |o--o{ thanh_toan : "nguoi_ghi_nhan_id"
    tai_khoan |o--o{ thiet_bi : "chu_so_huu_id"
    tai_khoan |o--o{ yeu_cau_duyet : "nguoi_duyet_id"
    tai_khoan ||--o{ yeu_cau_duyet : "nguoi_yeu_cau_id"
```
