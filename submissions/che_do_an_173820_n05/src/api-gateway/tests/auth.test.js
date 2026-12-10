// Kiểm thử API xác thực (FR-01a, FR-01b) – Test case TC-01, TC-01b trong RTM
// Dựa trên kịch bản Gherkin trong docs/BDD_Scenarios.md
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const request = require('supertest');
const app = require('../src/index');

describe('POST /api/auth/register (TC-01)', () => {
  test('TC-01-1: Đăng ký thành công với email và mật khẩu hợp lệ', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'nguoidung@example.com', password: 'MatKhau123' });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe('nguoidung@example.com');
    expect(res.body.userId).toBeDefined();
  });

  test('TC-01-2: Thiếu email hoặc mật khẩu thì báo lỗi MISSING_FIELDS', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'nguoidung@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('MISSING_FIELDS');
  });

  test('TC-01-3: Email sai định dạng thì báo lỗi INVALID_EMAIL', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'khong-phai-email', password: 'MatKhau123' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_EMAIL');
  });

  test('TC-01-4: Mật khẩu dưới 8 ký tự thì báo lỗi WEAK_PASSWORD', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'nguoidung@example.com', password: '123' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('WEAK_PASSWORD');
  });
});

describe('POST /api/auth/login (TC-01b)', () => {
  test('TC-01b-1: Đăng nhập trả về token dạng Bearer', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nguoidung@example.com', password: 'MatKhau123' });

    expect(res.status).toBe(200);
    expect(res.body.tokenType).toBe('Bearer');
    expect(typeof res.body.token).toBe('string');
  });

  test('TC-01b-2: Thiếu mật khẩu thì báo lỗi MISSING_FIELDS', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nguoidung@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('MISSING_FIELDS');
  });

  test('TC-01b-3: Token đăng nhập dùng được để gọi /api/auth/me', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nguoidung@example.com', password: 'MatKhau123' });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('nguoidung@example.com');
  });

  test('TC-01b-4: Gọi /api/auth/me không có token thì báo lỗi 401', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
