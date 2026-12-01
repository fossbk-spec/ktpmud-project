# BDD Scenarios — ThamThuoc

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

31 kịch bản đặc tả Gherkin; chưa phải bộ test tự động đã chạy. Dùng dữ liệu giả lập.

## BDD-01. Tra cứu hợp lệ
```gherkin
Feature: Tra cứu hợp lệ
  Scenario: Tra cứu hợp lệ
    Given danh mục có thuốc mẫu
    When người dùng tìm theo tên thuốc
    Then hệ thống hiển thị kết quả phù hợp
```

## BDD-02. Không tìm thấy
```gherkin
Feature: Không tìm thấy
  Scenario: Không tìm thấy
    Given tên không tồn tại
    When người dùng tìm kiếm
    Then hệ thống thông báo không tìm thấy
```

## BDD-03. Gợi ý
```gherkin
Feature: Gợi ý
  Scenario: Gợi ý
    Given danh mục có tên phù hợp
    When người dùng nhập một phần tên
    Then hệ thống hiển thị gợi ý
```

## BDD-04. Chi tiết
```gherkin
Feature: Chi tiết
  Scenario: Chi tiết
    Given có ID thuốc hợp lệ
    When người dùng mở chi tiết
    Then hệ thống hiển thị thông tin thuốc
```

## BDD-05. Cùng hoạt chất
```gherkin
Feature: Cùng hoạt chất
  Scenario: Cùng hoạt chất
    Given thuốc có hoạt chất xác định
    When người dùng mở danh sách cùng hoạt chất
    Then hệ thống hiển thị sản phẩm tương ứng
```

## BDD-06. Bao bì rõ
```gherkin
Feature: Bao bì rõ
  Scenario: Bao bì rõ
    Given ảnh bao bì mẫu rõ
    When người dùng tải ảnh
    Then hệ thống hiển thị kết quả nhận diện
```

## BDD-07. Bao bì mờ
```gherkin
Feature: Bao bì mờ
  Scenario: Bao bì mờ
    Given ảnh không đủ thông tin
    When người dùng tải ảnh
    Then hệ thống yêu cầu kiểm tra hoặc báo lỗi
```

## BDD-08. Đơn rõ
```gherkin
Feature: Đơn rõ
  Scenario: Đơn rõ
    Given ảnh đơn giả lập rõ
    When người dùng quét đơn
    Then hệ thống hiển thị danh sách thuốc
```

## BDD-09. Đơn mờ
```gherkin
Feature: Đơn mờ
  Scenario: Đơn mờ
    Given ảnh đơn khó đọc
    When người dùng quét đơn
    Then hệ thống đánh dấu thông tin chưa chắc chắn
```

## BDD-10. Sai định dạng
```gherkin
Feature: Sai định dạng
  Scenario: Sai định dạng
    Given tệp không phải ảnh hợp lệ
    When người dùng tải tệp
    Then hệ thống từ chối và báo lỗi
```

## BDD-11. Nhập tay
```gherkin
Feature: Nhập tay
  Scenario: Nhập tay
    Given danh sách thuốc hợp lệ
    When người dùng gửi đơn thủ công
    Then hệ thống hiển thị kết quả phân tích
```

## BDD-12. Đơn rỗng
```gherkin
Feature: Đơn rỗng
  Scenario: Đơn rỗng
    Given không có thuốc
    When người dùng gửi đơn
    Then hệ thống từ chối dữ liệu
```

## BDD-13. Khớp chính xác
```gherkin
Feature: Khớp chính xác
  Scenario: Khớp chính xác
    Given tên và hàm lượng khớp danh mục
    When người dùng phân tích
    Then hệ thống ưu tiên sản phẩm khớp
```

## BDD-14. Khớp gần
```gherkin
Feature: Khớp gần
  Scenario: Khớp gần
    Given tên gần giống danh mục
    When người dùng phân tích
    Then hệ thống hiển thị ứng viên cần xác nhận
```

## BDD-15. Không có thuốc
```gherkin
Feature: Không có thuốc
  Scenario: Không có thuốc
    Given tên không có trong danh mục
    When người dùng phân tích
    Then hệ thống thông báo chưa tìm thấy
```

## BDD-16. Chọn sản phẩm
```gherkin
Feature: Chọn sản phẩm
  Scenario: Chọn sản phẩm
    Given có nhiều ứng viên
    When người dùng chọn sản phẩm
    Then hệ thống cập nhật sản phẩm được chọn
```

## BDD-17. Thiếu hoạt chất
```gherkin
Feature: Thiếu hoạt chất
  Scenario: Thiếu hoạt chất
    Given thuốc chưa có liên kết
    When người dùng kiểm tra tương tác
    Then hệ thống thông báo thiếu dữ liệu
```

## BDD-18. Xác nhận hoạt chất
```gherkin
Feature: Xác nhận hoạt chất
  Scenario: Xác nhận hoạt chất
    Given có hoạt chất gợi ý
    When người dùng xác nhận
    Then hệ thống cập nhật thông tin đã xác nhận
```

## BDD-19. Có tương tác
```gherkin
Feature: Có tương tác
  Scenario: Có tương tác
    Given cặp hoạt chất có trong CSDL
    When người dùng phân tích
    Then hệ thống hiển thị cảnh báo và nguồn nếu có
```

## BDD-20. Không có bản ghi
```gherkin
Feature: Không có bản ghi
  Scenario: Không có bản ghi
    Given cặp không có trong CSDL
    When người dùng phân tích
    Then hệ thống không khẳng định đơn an toàn
```

## BDD-21. Sửa thuốc
```gherkin
Feature: Sửa thuốc
  Scenario: Sửa thuốc
    Given có kết quả đã lưu
    When người dùng sửa tên thuốc
    Then hệ thống lưu thông tin mới
```

## BDD-22. Phân tích lại
```gherkin
Feature: Phân tích lại
  Scenario: Phân tích lại
    Given đơn đã chỉnh sửa
    When người dùng phân tích lại
    Then hệ thống cập nhật kết quả
```

## BDD-23. Tạo hồ sơ
```gherkin
Feature: Tạo hồ sơ
  Scenario: Tạo hồ sơ
    Given tên hồ sơ hợp lệ
    When người dùng tạo hồ sơ
    Then hệ thống hiển thị hồ sơ mới
```

## BDD-24. Đổi tên hồ sơ
```gherkin
Feature: Đổi tên hồ sơ
  Scenario: Đổi tên hồ sơ
    Given hồ sơ tồn tại
    When người dùng đổi tên
    Then hệ thống hiển thị tên mới
```

## BDD-25. Gán đơn
```gherkin
Feature: Gán đơn
  Scenario: Gán đơn
    Given đơn và hồ sơ tồn tại
    When người dùng gán đơn
    Then hệ thống đơn thuộc hồ sơ
```

## BDD-26. Nhiều đơn
```gherkin
Feature: Nhiều đơn
  Scenario: Nhiều đơn
    Given có ít nhất hai đơn
    When người dùng chọn đơn và kiểm tra
    Then hệ thống hiển thị kết quả tương tác chéo
```

## BDD-27. Xem lịch sử
```gherkin
Feature: Xem lịch sử
  Scenario: Xem lịch sử
    Given có bản ghi đã lưu
    When người dùng mở lịch sử
    Then hệ thống hiển thị bản ghi
```

## BDD-28. Xóa lịch sử
```gherkin
Feature: Xóa lịch sử
  Scenario: Xóa lịch sử
    Given có bản ghi thử nghiệm
    When người dùng xóa bản ghi
    Then hệ thống bản ghi không còn trong danh sách
```

## BDD-29. Xóa hồ sơ
```gherkin
Feature: Xóa hồ sơ
  Scenario: Xóa hồ sơ
    Given có hồ sơ thử nghiệm
    When người dùng xóa hồ sơ
    Then hệ thống hồ sơ không còn trong danh sách
```

## BDD-30. AI lỗi
```gherkin
Feature: AI lỗi
  Scenario: AI lỗi
    Given dịch vụ AI không phản hồi
    When người dùng quét ảnh
    Then hệ thống hiển thị lỗi có thể xử lý
```

## BDD-31. Health
```gherkin
Feature: Health
  Scenario: Health
    Given backend đã khởi động và có CSDL
    When người dùng gọi GET /health
    Then hệ thống trả HTTP 200 và trạng thái sẵn sàng
```
