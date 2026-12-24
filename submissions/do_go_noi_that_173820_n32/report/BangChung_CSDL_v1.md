# Bằng chứng CSDL v1: truy cập đồng thời, sao lưu – khôi phục, kế hoạch truy vấn — do_go_noi_that_173820_n32

Phiên bản: 20/12/2026. Bổ sung cho `SECURITY_REPORT.md` (bảo mật, phân quyền, đo thời gian phản hồi qua HTTP).

Mọi số liệu dưới đây do test hoặc script trong `src/backend/` sinh ra và chạy lại được (mục 5). Môi trường đo:
Windows 11, PostgreSQL 17.12, Python 3.11. CSDL dựng mới bằng `python -m app.bootstrap --reset` (dữ liệu mẫu và
30 mặt hàng bổ sung: 41 mặt hàng, 44 dòng sổ cái, 8 migration). Toàn bộ bộ test: 242 đạt, 0 bỏ qua.

## 1. Tóm tắt

| Hạng mục | Cơ chế | Bằng chứng | Kết quả |
|---|---|---|---|
| Giao dịch | Mỗi request ghi dữ liệu chạy trong đúng một giao dịch (`db.transaction()`); service không tự commit; lỗi thì ROLLBACK cả giao dịch | `ViDu_API_v1.md` ví dụ 12; mục 2 | Lỗi 409 không để lại đơn dở dang |
| Ràng buộc dữ liệu | Hai lớp: Pydantic ở API (422) và trong CSDL (CHECK, FK, UNIQUE; trigger bảo vệ sổ cái, nhật ký, lịch sử giá, mã KV001/KV002) | `ViDu_API_v1.md` ví dụ 11; `test_ledger_immutability.py` | Đạt |
| Index | GIN trigram cho tra giá, B-tree cho sổ cái theo mặt hàng, khóa chính cho khóa dòng | Mục 4; `PhuLuc_KeHoachTruyVan_v1.md` | Dùng đúng index ở 20.000 mặt hàng và 200.000 dòng sổ cái; tìm ra 1 điểm nghẽn |
| Phân quyền | Thợ không nhận giá vốn, giá sàn; endpoint của Chủ trả 403 cho Thợ | `SECURITY_REPORT.md`; `ViDu_API_v1.md` ví dụ 6, 7, 8, 13 | Đạt |
| Truy cập đồng thời | `SELECT … FOR UPDATE` trên mặt hàng trước khi đọc tồn, khóa theo thứ tự id | Mục 2; `test_dong_thoi.py` (4 test) | Không bán vượt tồn; đối chứng: bỏ khóa thì tồn khả dụng = −1 |
| Sao lưu, khôi phục | `pg_dump -Fc` / `pg_restore` | Mục 3; `PhuLuc_DienTapKhoiPhuc_v1.md` | 35/35 bảng khớp; tìm và sửa 1 lỗi làm mất bảng khi khôi phục |

## 2. Truy cập đồng thời

### 2.1 Cơ chế

- **Tồn kho không lưu thành một con số.** Tồn = tổng sổ cái `so_cai_ton` (view `v_ton_kho`). Sổ cái chỉ được INSERT:
  trigger chặn UPDATE, DELETE, TRUNCATE (SQLSTATE `KV001`). Không có ô "tồn" nào để hai người cùng ghi đè lên nhau.
- **Kiểm tra rồi mới ghi vẫn có thể sai.** Hai giao dịch cùng đọc "còn 1 cái" rồi cùng ghi sẽ bán 2 cái. Vì vậy các
  hàm ghi kho gọi `inventory.khoa_bien_the()` trước khi đọc tồn: giữ chỗ, nhả chỗ, xuất kho cho đơn, nhập kho theo
  phiếu, điều chỉnh, kiểm kê, xóa mặt hàng khỏi danh mục. Hàm này chạy
  `SELECT id FROM bien_the WHERE id = ANY(%s) ORDER BY id FOR UPDATE`. Riêng nhập hàng khách trả lại
  (`nhap_tra_hang`) không khóa mặt hàng: nó chỉ cộng tồn, không thể gây bán vượt, và đơn đã bị khóa trước đó
  (`orders.khoa_don`).
- **READ COMMITTED** (mức mặc định): câu đọc tồn chạy sau khi đã có khóa, nên thấy dữ liệu người trước vừa commit.
- **Khóa theo id tăng dần**: hai đơn cùng có mặt hàng A và B luôn khóa A trước B, không tạo vòng chờ (deadlock).

### 2.2 Test

File `src/backend/tests/test_dong_thoi.py`. Khác các test khác (chạy trong một giao dịch rồi ROLLBACK), ở đây mỗi
người dùng là một kết nối PostgreSQL riêng và COMMIT thật. Test đọc `pg_stat_activity` để xác nhận phiên thứ hai
thật sự đứng chờ khóa và chờ ở câu lệnh nào. Tồn ghi theo bộ (hiện có, đang giữ chỗ, khả dụng).

| Test | Kịch bản | Kết quả quan sát |
|---|---|---|
| `test_hai_nguoi_cung_ban_mon_cuoi_cung` | Còn 1 cái. T1 lập đơn, chưa commit; T2 lập đơn | T2 đứng chờ tại `INSERT INTO bo_dem_ma … ON CONFLICT` (bộ đếm mã đơn). T1 commit, T2 nhận 409 `KHONG_DU_TON`, `kha_dung` = 0. Tồn (1, 1, 0) |
| `test_tam_nguoi_tranh_ba_mon_chi_ba_nguoi_mua_duoc` | Còn 3 cái, 8 luồng cùng xuất phát (`threading.Barrier`) | Đúng 3 đơn thành công, 5 đơn nhận `KHONG_DU_TON`. Tồn (3, 3, 0) |
| `test_kiem_ke_giam_ton_khi_mon_cuoi_dang_duoc_giu` | Còn 1 cái, T1 giữ chỗ chưa commit; T2 (Chủ) ghi kiểm kê thiếu 1 | T2 đứng chờ tại `SELECT … FROM bien_the … FOR UPDATE`. T1 commit, T2 nhận 409 `DIEU_CHINH_AM`. Tồn (1, 1, 0) |
| `test_doi_chung_tat_khoa_thi_kiem_ke_ban_vuot_ton` | Đối chứng: như test trên nhưng thay `khoa_bien_the` bằng hàm rỗng | T2 kiểm tra tồn khi chưa thấy giữ chỗ của T1 (qua), chỉ đứng chờ ở khóa ghi nhật ký (`INSERT INTO nhat_ky`), rồi ghi −1. Tồn **(0, 1, −1)**: đã giữ chỗ cho khách một món kho không còn |

Cả 4 test đạt trong 3 lần chạy riêng file và trong lần chạy toàn bộ 242 test.

### 2.3 Rút ra từ các test

- Test đối chứng cho thấy test kiểm kê đạt là nhờ khóa hàng. Nếu ai đó bỏ `khoa_bien_the`, test kiểm kê sẽ hỏng.
- Khóa phải đứng **trước** bước kiểm tra. Khóa nhật ký (advisory lock của chuỗi băm) cũng làm T2 chờ, nhưng chờ
  sau khi đã kiểm tra trên số cũ, nên không ngăn được bán vượt tồn.
- Hai đơn lập cùng lúc nối đuôi nhau ở bộ đếm mã đơn trong ngày (một dòng `bo_dem_ma` cho mỗi ngày, khóa tới hết
  giao dịch), trước cả bước giữ chỗ. Vì vậy hai test đầu vẫn đạt khi tắt khóa hàng (đã thử). Chỉ test kiểm kê mới
  phân biệt được có khóa hay không. Hệ quả về hiệu năng: mọi giao dịch lập đơn trong ngày đi qua một điểm tuần tự.
  Với một cửa hàng vài máy bán thì chấp nhận được; nếu mở rộng nhiều chi nhánh thì cần cấp mã theo sequence.

## 3. Sao lưu và khôi phục

### 3.1 Quy trình

Theo `src/HUONG_DAN_DEPLOY_CLOUDFLARE.md` mục 6: mỗi ngày `pg_dump -Fc` (định dạng custom, nén, khôi phục chọn lọc
được) rồi chép sang nơi khác, kèm thư mục `backend/storage` (ảnh, XML hóa đơn). Khôi phục bằng
`pg_restore --clean --no-owner`.

### 3.2 Diễn tập

Script `src/backend/scripts/dien_tap_khoi_phuc.py` chỉ đọc CSDL nguồn:

1. Sao lưu bằng `pg_dump -Fc`.
2. Khôi phục sang một CSDL mới tạo (tình huống hỏng máy, dựng lại máy khác).
3. Đối chiếu bản khôi phục với nguồn:
   - từng bảng: số dòng và MD5 toàn bộ nội dung;
   - sequence, số trigger và index;
   - tồn kho tính từ sổ cái;
   - chuỗi băm nhật ký;
   - thử UPDATE sổ cái, phải bị chặn.
4. Ghi thêm một dòng vào bản khôi phục, rồi chạy đúng lệnh `pg_restore --clean` của hướng dẫn đè lên. Cách này
   kiểm tra cả lệnh khôi phục lẫn lượng dữ liệu bị mất.
5. Xóa CSDL thử và file sao lưu.

Kết quả lần chạy cuối (chi tiết ở `PhuLuc_DienTapKhoiPhuc_v1.md`):

| Kiểm tra | Kết quả |
|---|---|
| `pg_dump` | 0,38 giây, file 153 KB, 35 bảng, 563 dòng |
| `pg_restore` sang CSDL mới | Mã thoát 0, 0,75 giây |
| Từng bảng (số dòng và MD5 nội dung) | 35/35 khớp |
| Sequence | 29/29 khớp |
| Trigger, index | 11 = 11, 68 = 68 |
| Tồn kho (`v_ton_kho`) | Khớp |
| Chuỗi băm nhật ký (`kiem_tra_chuoi_nhat_ky()`) | 0 dòng đứt hoặc sai |
| UPDATE sổ cái trên bản khôi phục | Bị chặn, `KV001`: trigger toàn vẹn được khôi phục cùng dữ liệu |
| `pg_restore --clean` đè lên dữ liệu mới hơn | Mã thoát 0, 0,97 giây, khớp nguồn. Dòng ghi sau lần sao lưu bị mất (đúng như dự kiến, xem RPO) |

### 3.3 Lỗi tìm ra nhờ diễn tập (đã sửa)

Lần diễn tập đầu tiên, `pg_restore` trả mã thoát 1:

```
pg_restore: error: could not execute query: ERROR:  function f_unaccent(text) does not exist
LINE 1:  SELECT regexp_replace(lower(f_unaccent($1)), '\s+', ' ', 'g...
Command was: CREATE TABLE public.tu_dong_nghia (
...
pg_restore: warning: errors ignored on restore: 6
```

Bảng `tu_dong_nghia` (từ đồng nghĩa cho tra giá, 11 dòng) không được tạo; số index còn 66/68.

- **Nguyên nhân.** `pg_restore` chạy với `search_path` rỗng. Cột sinh `tu_dong_nghia.tu_khoa_cn` gọi hàm
  `f_chuan_hoa`, mà hàm này (migration 001) gọi `f_unaccent` không ghi schema.
- **Hậu quả nếu khôi phục thật.** Tra giá lỗi, vì `catalog.chuan_hoa_truy_van` đọc bảng này. Thêm hoặc sửa mặt hàng
  cũng lỗi, vì trigger tìm kiếm của `bien_the` và `bo_san_pham` gọi `f_mo_rong_dong_nghia`, hàm cũng đọc bảng này.
  Nguy hiểm ở chỗ `pg_restore` vẫn chạy hết và chỉ cảnh báo ở dòng cuối, người làm dễ tưởng đã khôi phục xong.
- **Sửa.** Migration `008_khoi_phuc_duoc.sql` ghi rõ `public.f_unaccent`. Hàm vẫn là SQL thuần để PostgreSQL inline
  được, và kết quả hàm không đổi nên không phải tính lại cột đã lưu.
- **Test hồi quy.** `test_khoi_phuc.py` (2 test) chạy với `SET LOCAL search_path = ''` giống `pg_restore`. Trước khi
  sửa, cả hai lỗi `function f_unaccent(text) does not exist`; sau khi sửa, cả hai đạt. Các lần diễn tập sau: mã
  thoát 0, 35/35 bảng khớp.
- **Bài học, đã ghi vào hướng dẫn triển khai.** Sau khi khôi phục phải xem mã thoát và dòng `errors ignored on
  restore`, và diễn tập định kỳ bằng script.

### 3.4 RPO, RTO và giới hạn

- **RPO** (lượng dữ liệu có thể mất): tối đa một ngày với lịch sao lưu hằng ngày; bước 4 minh họa đúng điều này.
  Muốn giảm thì sao lưu nhiều lần trong ngày hoặc lưu WAL liên tục để khôi phục tới thời điểm bất kỳ (PITR). Nhóm
  chưa làm PITR.
- **RTO** (thời gian khôi phục): `pg_restore` dưới 1 giây với dữ liệu mẫu. Cửa hàng thật có khoảng 100 mặt hàng
  (file KiotViet), cùng cỡ dữ liệu mẫu, nhưng đơn hàng và sổ cái tăng dần theo thời gian, nên cần đo lại định kỳ bằng
  chính script diễn tập. Thời gian cài lại PostgreSQL và ứng dụng trên máy mới chưa đo.
- **Giới hạn:**
  - Script chỉ kiểm tra CSDL. Thư mục `backend/storage` được sao lưu bằng cách chép, chưa diễn tập khôi phục.
  - File sao lưu chưa mã hóa mà có thông tin khách hàng (tên, số điện thoại, mã số thuế), nên phải cất ở nơi an
    toàn.

## 4. Kế hoạch truy vấn và index

### 4.1 Cách đo

Script `src/backend/scripts/ke_hoach_truy_van.py` bọc kết nối để bắt đúng câu SQL mà hàm của ứng dụng chạy
(`catalog.tim_kiem`, `inventory.ton`, `inventory.khoa_bien_the`), rồi chạy `EXPLAIN (ANALYZE, BUFFERS)` câu đó. Dữ
liệu lớn (thêm 20.000 mặt hàng, hoặc 200.000 dòng sổ cái) được tạo trong giao dịch rồi ROLLBACK. Chạy 3 lần: cách
đọc bảng giống hệt nhau cả 3 lần; thời gian ghi khoảng nhỏ nhất – lớn nhất (`Execution Time` của PostgreSQL, chưa
gồm mạng).

Ba chi tiết đo phải xử lý, vì bỏ qua sẽ cho số sai:

- `ANALYZE` ghi số dòng ước lượng tại chỗ, không theo giao dịch, nên ROLLBACK không trả lại. Bản đầu của script vì
  thế đo tra giá 41 mặt hàng ra 66,8 ms: planner tưởng bảng còn 20.041 dòng và chọn chạy song song. Script hiện
  VACUUM/ANALYZE trước khi đo và sau mỗi lần ROLLBACK.
- Index GIN để dòng mới chèn trong "pending list" chưa sắp xếp, làm planner bỏ qua index. Script dọn pending list
  sau khi chèn, giống trạng thái khi chạy thật (autovacuum dọn định kỳ).
- Lần chạy đầu trong phiên còn tốn thời gian nạp catalog, nên mỗi câu được chạy nóng một lần trước khi đo.

### 4.2 Kết quả

| # | Truy vấn | Quy mô | Đọc bảng chính bằng | Thời gian (3 lần) |
|---|---|---|---|---:|
| 1 | Tra giá `GET /api/hang-hoa/tim-kiem` | 41 mặt hàng | Seq Scan (bảng chỉ vài trang) | 0,37–0,69 ms |
| 2 | Tồn một mặt hàng | 44 dòng sổ cái | Seq Scan | 0,07–0,08 ms |
| 3 | Tra giá | 20.041 mặt hàng | Bitmap Index Scan `bien_the_tim_kiem_trgm` (lọc còn 3 dòng trong 0,42 ms); `v_ton_kho` gom tồn cả 20.041 mặt hàng; chạy song song 2 worker | 59,3–65,6 ms |
| 4 | Khóa mặt hàng (`FOR UPDATE`) | 20.041 mặt hàng | Index Scan `bien_the_pkey` | 0,02–0,04 ms |
| 5 | Như #3, tắt chạy song song | 20.041 mặt hàng | Như #3 | 19,0–22,9 ms |
| 6 | Tồn một mặt hàng | 200.044 dòng sổ cái (khoảng 4.900 dòng mỗi mặt hàng) | Bitmap Index Scan `so_cai_ton_bien_the_idx` | 3,7–4,0 ms |
| 7 | Tra giá | 41 mặt hàng, 200.044 dòng sổ cái | Seq Scan toàn bộ `so_cai_ton` để gom tồn; song song 2 worker | 136–159 ms |

Kế hoạch đầy đủ và câu SQL ở `PhuLuc_KeHoachTruyVan_v1.md`.

### 4.3 Nhận xét

- **Index được dùng đúng chỗ:**
  - Tra giá theo trigram (#3). `LIKE '%…%'` không dùng được B-tree.
  - Khóa dòng theo khóa chính (#4).
  - Tồn một mặt hàng theo index sổ cái (#6): 200.000 dòng vẫn khoảng 4 ms.
- **Ở dữ liệu nhỏ (#1, #2), planner chọn Seq Scan là đúng.** Bảng chỉ vài trang, đọc thẳng rẻ hơn đi qua index.
- **Điểm nghẽn: tra giá ghép với view `v_ton_kho`.** View này `GROUP BY` trên toàn bộ `bien_the` ghép `so_cai_ton`.
  PostgreSQL không đẩy điều kiện lọc vào trong view có `GROUP BY`, nên tính tồn cho mọi mặt hàng rồi mới ghép với
  vài dòng khớp:
  - #3: bước gom tồn mất khoảng 27 ms, trong khi index chỉ mất 0,42 ms.
  - #7: gom 200.044 dòng sổ cái mất khoảng 150 ms.
  - Thời gian tăng theo số mặt hàng và số dòng sổ cái, không theo số kết quả.
- **Chạy song song không có lợi ở đây.** Bật chạy song song chậm hơn khoảng 40 ms (#3 so với #5). Phần chênh này là
  chi phí khởi động worker trên Windows, lớn hơn phần việc được chia.
- **Hướng cải tiến (đề xuất, chưa làm):**
  - (a) Tính tồn chỉ cho các dòng khớp, bằng `LEFT JOIN LATERAL (SELECT … FROM so_cai_ton WHERE bien_the_id =
    bt.id)`, để dùng `so_cai_ton_bien_the_idx` như #6.
  - (b) Thêm bảng số dư chốt định kỳ; sổ cái vẫn là nguồn gốc, chỉ cộng phần phát sinh sau lần chốt.
  - (c) Tắt chạy song song cho vai trò ứng dụng (`ALTER ROLE khanhvan SET max_parallel_workers_per_gather = 0`)
    trên máy Windows.
  - Ở quy mô cửa hàng hiện nay (khoảng 100 mặt hàng), chi phí này nhỏ (#1). Ước tính tuyến tính theo #7: mỗi
    khoảng 1.300 dòng sổ cái làm mỗi lần tra giá chậm thêm khoảng 1 ms. Vì vậy nên làm (a) trước khi sổ cái lên hàng
    trăm nghìn dòng.

## 5. Cách chạy lại

Trong `src/backend/`, với PostgreSQL 17. Test luôn tự dựng CSDL riêng `khanhvan_test`. Hai script đầu dùng CSDL ở
`DATABASE_URL` (mặc định `khanhvan`):

```
python -m pytest tests/test_dong_thoi.py tests/test_khoi_phuc.py -v -s   # 6 test, in ra câu lệnh đang chờ khóa
python scripts/ke_hoach_truy_van.py --ra ke_hoach.md                     # dữ liệu giả bị ROLLBACK
python scripts/dien_tap_khoi_phuc.py --ra dien_tap.md                    # cần quyền CREATEDB (bootstrap đã cấp)
python scripts/vi_du_api.py --url http://127.0.0.1:8000 --ra vi_du.md --openapi openapi.json
```

`vi_du_api.py` tạo một đơn và gửi webhook ký bằng khóa demo, nên tự dừng nếu máy chủ không ở chế độ demo
(`DEV_MODE=1`).
