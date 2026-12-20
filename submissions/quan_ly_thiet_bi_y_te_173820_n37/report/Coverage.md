# Độ phủ kiểm thử · 20/12/2026

Đo trên bản sao riêng của mã nguồn 23b5c66 trong gói nộp. JaCoCo 0.8.13 thu dữ liệu từ 50 bài thử backend và 8 bài thử Gateway trên Java 21. Lượt đo này chạy riêng bằng Maven, không đóng gói giao diện. Các bảng CSV ghi số liệu từng lớp. Một dòng có thể xuất hiện trong nhiều lớp. Tỷ lệ toàn mô-đun dùng bộ đếm từ XML của JaCoCo.

| Thành phần | Dòng đã chạy | Nhánh đã chạy |
|---|---|---|
| **backend** | 923/1022 (90,31%) | 546/788 (69,29%) |
| vn.edu.qltbyt.equipment | 170/193 (88,08%) | 87/122 (71,31%) |
| vn.edu.qltbyt | 1/2 (50,00%) | Không có nhánh |
| vn.edu.qltbyt.repair | 94/102 (92,16%) | 58/84 (69,05%) |
| vn.edu.qltbyt.organization | 25/35 (71,43%) | 13/24 (54,17%) |
| vn.edu.qltbyt.common | 77/80 (96,25%) | 76/110 (69,09%) |
| vn.edu.qltbyt.catalog | 48/52 (92,31%) | 50/61 (81,97%) |
| vn.edu.qltbyt.config | 116/123 (94,31%) | 32/48 (66,67%) |
| vn.edu.qltbyt.identity | 170/193 (88,08%) | 83/142 (58,45%) |
| vn.edu.qltbyt.care | 118/128 (92,19%) | 52/77 (67,53%) |
| vn.edu.qltbyt.stock | 104/114 (91,23%) | 95/120 (79,17%) |
| **gateway** | 31/33 (93,94%) | 26/30 (86,67%) |
| vn.edu.qltbyt.gateway | 31/33 (93,94%) | 26/30 (86,67%) |
| Máy khách · chỉ client.js | 96,43% | 85,45% |

[XML backend](evidence/backend-jacoco.xml) · [CSV backend](evidence/backend-jacoco.csv) · [XML Gateway](evidence/gateway-jacoco.xml) · [CSV Gateway](evidence/gateway-jacoco.csv) · [Máy khách](evidence/client-coverage.txt)

Độ phủ client.js được đo riêng với Node 24.22.1, năm bài thử và bộ lọc chỉ gồm tệp quản lý phiên. Không suy rộng cho toàn bộ giao diện React. Chưa đo độ phủ từ trình duyệt.

## Tái lập

Trong một bản sao riêng của src, giữ nguyên nguồn Java và thêm `@{argLine} ` trước `-Djava.net.preferIPv4Stack=true` trong thẻ argLine của Surefire ở hai pom.xml để Maven nạp tác tử JaCoCo khi chạy test. Dùng Java 21, Maven 3.9.11 và Node 24. Từ thư mục src chạy các lệnh sau.

```powershell
mvn -f backend/pom.xml org.jacoco:jacoco-maven-plugin:0.8.13:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.13:report
mvn -f gateway/pom.xml org.jacoco:jacoco-maven-plugin:0.8.13:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.13:report
Set-Location frontend
node --experimental-test-coverage --test --test-coverage-include="**/src/lib/client.js" tests/client.test.mjs
```

Đọc target/site/jacoco/jacoco.xml của mỗi mô-đun. Tỷ lệ bằng số phần tử được chạy chia cho tổng phần tử được chạy và chưa chạy. Các số đo này không thể hiện mức độ an toàn của sản phẩm hoặc mức phù hợp tại một cơ sở cụ thể.
