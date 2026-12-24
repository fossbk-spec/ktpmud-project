# Ma trận truy vết yêu cầu
| ID | Module / tài liệu | Minh chứng | Trạng thái |
|---|---|---|---|
| FR01 | server/farm-auth, worker-auth | I01/I02 | Pass lõi |
| FR02 | model.visibleData, sessionActor | I03/I06/S03 | Pass lõi |
| FR03 | model flock.save/split/export | workflow, ảnh nền | Có code; chưa E2E |
| FR04–05 | model, supplies, approval.resolve | workflow pending/prices/mortality, S04 | Pass lõi |
| FR06 | supplies/operations | workflow integer units/S04 | Pass lõi một phần |
| FR07 | finance/model | workflow attendance/monthly wage | Pass lõi |
| FR08 | reports/export | workflow multi-year, benchmark, D06 | Pass lõi + lọc online |
| FR09 | model/service | I05, benchmark task.save | Pass lõi |
| FR10 | FarmApp/sample | workflow fresh, D01 | Pass lõi và mở demo; reset online chưa chạy |
| FR11 | demo trực tuyến | D01–D04 | Quan sát UI; thiếu source mới |
| FR12 | demo trực tuyến | D05 | Pass thao tác demo |
| FR13 | getAlerts/planning | code review | Rule có; AI chưa chứng minh |
| NFR01/02 | benchmark | log benchmark | đo lõi, chưa SLA |
| NFR03 | triển khai | chưa đo uptime | Chưa test |
| NFR04 | auth, validation, audit | I01–I06/S01–S04 | pass phạm vi lõi; chưa pentest |
| NFR05 | khảo sát | SURVEY_ANONYMOUS | dữ liệu 22; cần cải tiến |
| NFR06 | SECURITY_PRIVACY, manifest | rà soát gói | không chứa bản gốc có PII; cần kiểm lại trước push |
