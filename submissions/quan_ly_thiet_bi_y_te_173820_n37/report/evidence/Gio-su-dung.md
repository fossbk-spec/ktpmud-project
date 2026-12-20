# Ghi giờ sử dụng thiết bị theo ngày

[FR-33 và US-34](../SRS.md) · [TC-67 và TC-68](../Backlog.md) · [Ma trận truy vết](../RTM.md)

Hai phương thức kiểm thử tích hợp trên PostgreSQL tạm trong bản sao mã nguồn đều đạt. Không có lỗi hoặc ca bị bỏ qua. Kết quả này được ghi riêng với 78 lượt kiểm thử ở mục V.4 của báo cáo.

- Phương thức có sẵn usageAndCostsAreSeparateAndScoped kiểm tra phạm vi truy cập và việc tách chi phí sửa chữa khỏi giờ sử dụng.
- Phương thức bổ sung v12UsageBoundaryForReport kiểm tra các giá trị biên và việc ghi trùng. Mỗi dòng dưới đây là một lần gửi cho cùng một máy.

| Ca | Ngày | Giờ dự kiến | Giờ thực tế | HTTP mong đợi | HTTP thực tế |
|---|---|---:|---:|---:|---:|
| TC-67 | Hôm nay | 24 | 24 | 204 | 204 |
| TC-68 | Hôm nay, gửi lại | 24 | 24 | 409 | 409 |
| TC-68 | Hôm qua | 24 | 24,01 | 400 | 400 |
| TC-68 | Hôm qua | 0 | 0 | 400 | 400 |
| TC-68 | Hôm qua | 24,01 | 0 | 400 | 400 |
| TC-67 | Hôm qua | 8 | 0 | 204 | 204 |

Sau sáu lần gửi, bảng equipment_usage lưu đúng hai bản ghi của máy.

## Cách chạy lại

Trong bản sao dùng để kiểm thử, thêm phương thức sau vào lớp BackendIntegrationTest. Chạy từ thư mục backend với cấu hình cơ sở dữ liệu kiểm thử tách biệt.

~~~sh
mvn "-Dtest=BackendIntegrationTest#v12UsageBoundaryForReport+usageAndCostsAreSeparateAndScoped" test
~~~

~~~java
    @Test void v12UsageBoundaryForReport() {
        String manager=token("manager2"),staff=token("staff");
        long eq=createEquipment(manager);
        String url="/api/v1/equipments/"+eq+"/usage";
        var day=vn.edu.qltbyt.common.VietnamDate.today();
        var row=new HashMap<String,Object>(Map.of("version",0,"usedOn",day.toString(),"plannedHours",24,"usedHours",24));
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        row.put("usedOn",day.minusDays(1).toString());
        row.put("usedHours",24.01);
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        row.put("usedHours",0);
        row.put("plannedHours",0);
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        row.put("plannedHours",24.01);
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        row.put("plannedHours",8);
        assertThat(call(HttpMethod.POST,url,row,staff).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM equipment_usage WHERE equipment_id=?",Integer.class,eq)).isEqualTo(2);
    }
~~~
