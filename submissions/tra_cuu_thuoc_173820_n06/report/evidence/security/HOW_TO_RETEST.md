# Hướng dẫn áp dụng bản vá và kiểm thử bổ sung

1. Bản vá chỉ thay đổi `src/backend/api/ocr.py` và thêm `src/backend/tests/test_security_smoke.py`. Nếu dự án local là `thamthuoc-deploy`, bỏ tiền tố `src/` khi copy. Giữ nguyên các file khác và đối chiếu bản vá nếu mã local mới hơn.
2. Không ghi đè CSDL, .env, lịch sử, mã nguồn đã chỉnh thêm hoặc các bộ test cũ.
3. Sau khi chép đúng vị trí, chạy tại backend (PowerShell):

```powershell
cd "$HOME\Downloads\thamthuoc-deploy\backend"
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv-deploy\Scripts\Activate.ps1
python -m pytest tests -v --tb=short --cov=. --cov-config=.coveragerc --cov-report=term-missing --cov-report=html --cov-report=xml --junitxml=pytest_junit.xml 2>&1 | Tee-Object -FilePath pytest_result.txt
```

4. Kỳ vọng 103 lượt Pass (nếu bộ test cũ có đúng 99 lượt). Lưu log mới vào `report/evidence/security/` cùng commit được kiểm thử; cập nhật số coverage nếu đo lại thành công. Bản vá đã được kiểm thử trên Linux, chưa mặc định coi bản Windows hay cloud đã được cập nhật.
5. Khi tích hợp xong, cập nhật lại Test_Report_Final, RTM, README, báo cáo Word nếu số liệu thay đổi. Giữ log 99 lượt trước đó như minh chứng lịch sử, phân biệt số liệu theo từng lần chạy. Kiểm tra cả ảnh JPG/PNG/WEBP hợp lệ qua UI để tránh lỗi hồi quy thực tế.
