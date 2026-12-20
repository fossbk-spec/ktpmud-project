# Kiểm thử phiên đăng nhập

Mã ứng dụng 23b5c66. Các ca đã đạt trong lượt chạy cục bộ.

- ✔ parallel 401 responses rotate refresh token exactly once and retry with new bearer (100.7456ms)
- ✔ failed refresh clears session and requests login without an infinite retry (4.4984ms)
- ✔ 403 and validation errors are returned without refreshing or repeating a mutation (2.1997ms)
- ✔ logout clears local session even when the server is unavailable (2.3534ms)
- ✔ late refresh cannot restore a session after logout (7.4404ms)
