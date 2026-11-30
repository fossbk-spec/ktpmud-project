USE Pharmacy;
GO

SELECT
    tenDangNhap AS [Tên đăng nhập],
    matKhau AS [Mật khẩu],
    vaiTro AS [Vai trò]
FROM dbo.TaiKhoan;