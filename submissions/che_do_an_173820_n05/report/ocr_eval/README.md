# Đánh giá OCR nhãn dinh dưỡng – cách chạy lại

1. `pip install pillow` rồi `python make_labels.py` → tạo 20 ảnh trong `labels/` và đáp án `truth.json` (dữ liệu tổng hợp, cố định seed 2026).
2. Cài Tesseract kèm dữ liệu tiếng Việt (`tesseract-ocr-vie`), `npm install tesseract.js tsx`.
3. Sửa đường dẫn import `ocrParser.ts` ở đầu `eval.mts` cho đúng vị trí thư mục `frontend/src/lib/`, rồi chạy:
   `npx tsx eval.mts truth.json labels results.json`
4. `results_v1.json`: kết quả bản đầu; `results_v2.json`: sau khi thêm kiểm tra chéo số liệu. Tổng hợp trong `../DanhGia_OCR.xlsx`.
5. `results_v3.json`: chạy lại với bộ đọc v3 (thêm "Cacbohydrat", đọc nhãn dạng đoạn văn), vẫn 115/120 trường = 95,8%.

## Ảnh sản phẩm thật (mục 4.3 báo cáo)

- `truth_real.json`: giá trị đọc bằng mắt trên nhãn 5 sản phẩm (TH true MILK, Hảo Hảo, Cosy, C2, Nescafé); `null` = nhãn không ghi hoặc không đọc được.
- Ảnh gốc là ảnh bán lẻ có bản quyền nên **không** đưa vào repo. Muốn chạy lại: đặt ảnh tên `real_01_th_truemilk.png` … `real_05_nescafe.png` vào một thư mục rồi chạy
  `npx tsx eval_real.mts truth_real.json <thu_muc_anh> ket_qua.json`
- `real_orig_v3.json` (ảnh nguyên bản) và `real_crop_v3.json` (cắt sát bảng): cùng đạt 4/20 trường.
