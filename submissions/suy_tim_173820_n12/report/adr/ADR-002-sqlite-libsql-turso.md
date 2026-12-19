# ADR-002: SQLite qua libSQL, production trên Turso

- **Trạng thái:** Chấp nhận, thay thế lựa chọn `better-sqlite3` ban đầu · **Ngày:** 09/11/2026 (commit [`0c848fd`](https://github.com/truonghoanglong364/CRE-HINT/commit/0c848fd))

## Bối cảnh
Bản đầu (commit [`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c), 21/10) dùng `better-sqlite3` với file cục bộ. Render gói miễn phí không có ổ đĩa bền vững: mỗi lần deploy hoặc khởi động lại, file SQLite mất.

## Quyết định
Chuyển sang `@libsql/client`: thiếu `TURSO_DATABASE_URL` thì dùng file `cre_hint.db` (chạy cục bộ, test), có thì kết nối Turso (libSQL trên mây). Mọi truy cập CSDL thành bất đồng bộ.

## Phương án đã cân nhắc
| Phương án | Ưu | Nhược |
|---|---|---|
| **libSQL/Turso (chọn)** | Giữ nguyên SQL SQLite; miễn phí; dữ liệu bền khi Render khởi động lại | Ghi đồng thời giới hạn; truy vấn qua mạng chậm hơn file cục bộ |
| PostgreSQL (Render/Neon) | Mạnh, ghi đồng thời tốt | Viết lại lược đồ, migration; gói miễn phí của Render hết hạn sau 90 ngày |
| Giữ better-sqlite3 + ổ đĩa Render | Đơn giản nhất | Ổ đĩa bền cần gói trả phí |

## Hệ quả và tác động
- Phạm vi: không đổi. Kiến trúc: toàn bộ truy cập CSDL trong `server.js` chuyển sang `async/await` (787 dòng thay đổi trong một commit ngày 09/11). Tiến độ: không làm lệch mốc Tuần 11.
- Migration chạy tự động trong `initDatabase()` (`ALTER TABLE ... ADD COLUMN` có kiểm tra cột), vì Turso giữ dữ liệu cũ giữa các lần deploy.
- Rủi ro: hai yêu cầu ghi cùng lúc có thể cấp trùng số thứ tự; đã giảm bằng câu UPDATE nguyên tử (xem [DATA_INTEGRITY_SECURITY.md](../DATA_INTEGRITY_SECURITY.md)).
- Lưu ý: thay đổi này nằm trong các commit của tác giả `nguyentien111203` (xem [CONTRIBUTIONS.md](../../CONTRIBUTIONS.md#commit-khong-thuoc-thanh-vien)).
