-- =====================================================================
-- 008: Bản sao lưu phải khôi phục được
-- =====================================================================
-- pg_restore chạy với search_path rỗng. Cột sinh tu_dong_nghia.tu_khoa_cn / tu_chuan_cn gọi f_chuan_hoa, và
-- hàm này (001) gọi f_unaccent không ghi schema, nên khi khôi phục bản pg_dump:
--   ERROR: function f_unaccent(text) does not exist ... SQL function "f_chuan_hoa" during inlining
-- pg_restore bỏ qua lỗi và chạy tiếp, kết quả là mất trắng bảng tu_dong_nghia; tra giá và trigger tìm kiếm của
-- bien_the hỏng theo. Phát hiện khi diễn tập khôi phục (backend/scripts/dien_tap_khoi_phuc.py).
--
-- Sửa: ghi rõ schema. Giữ hàm SQL thuần, không gắn SET search_path, để PostgreSQL vẫn inline được hàm.
-- Kết quả của hàm không đổi, nên không cần tính lại các cột đã lưu.
CREATE OR REPLACE FUNCTION f_chuan_hoa(text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT regexp_replace(lower(public.f_unaccent($1)), '\s+', ' ', 'g') $$;
