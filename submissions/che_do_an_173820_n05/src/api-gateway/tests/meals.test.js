// Kiểm thử API ghi chép bữa ăn (FR-08) – Test case TC-08 trong RTM
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const request = require('supertest');
const app = require('../src/index');

let token;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nguoidung@example.com', password: 'MatKhau123' });
  token = res.body.token;
});

describe('POST /api/meals (TC-08)', () => {
  test('TC-08-1: Chưa đăng nhập thì không được tạo bữa ăn (401)', async () => {
    const res = await request(app)
      .post('/api/meals')
      .send({ mealType: 'lunch', date: '2026-11-18' });

    expect(res.status).toBe(401);
  });

  test('TC-08-2: Tạo bữa ăn hợp lệ', async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${token}`)
      .send({ mealType: 'lunch', date: '2026-11-18' });

    expect(res.status).toBe(201);
    expect(res.body.mealId).toBeDefined();
    expect(res.body.items).toEqual([]);
  });

  test('TC-08-3: Thiếu mealType hoặc date thì báo lỗi MISSING_FIELDS', async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${token}`)
      .send({ mealType: 'lunch' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('MISSING_FIELDS');
  });

  test('TC-08-4: mealType không hợp lệ thì báo lỗi INVALID_MEAL_TYPE', async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${token}`)
      .send({ mealType: 'brunch', date: '2026-11-18' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_MEAL_TYPE');
  });

  test('TC-08-5: Ngày không tồn tại (30/02) thì báo lỗi INVALID_DATE', async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${token}`)
      .send({ mealType: 'dinner', date: '2026-02-30' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });
});

describe('POST /api/meals/:mealId/items (TC-08)', () => {
  let mealId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${token}`)
      .send({ mealType: 'breakfast', date: '2026-11-18' });
    mealId = res.body.mealId;
  });

  test('TC-08-6: Thêm món hợp lệ vào bữa ăn', async () => {
    const res = await request(app)
      .post(`/api/meals/${mealId}/items`)
      .set('Authorization', `Bearer ${token}`)
      .send({ foodId: 1, quantity: 500, unit: 'g' });

    expect(res.status).toBe(201);
    expect(res.body.item.quantity).toBe(500);
  });

  test('TC-08-7: Khối lượng âm thì báo lỗi INVALID_QUANTITY', async () => {
    const res = await request(app)
      .post(`/api/meals/${mealId}/items`)
      .set('Authorization', `Bearer ${token}`)
      .send({ foodId: 1, quantity: -50 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_QUANTITY');
  });

  test('TC-08-8: Đơn vị không hợp lệ thì báo lỗi INVALID_UNIT', async () => {
    const res = await request(app)
      .post(`/api/meals/${mealId}/items`)
      .set('Authorization', `Bearer ${token}`)
      .send({ foodId: 1, quantity: 100, unit: 'kg' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_UNIT');
  });

  test('TC-08-9: Bữa ăn không tồn tại thì báo lỗi MEAL_NOT_FOUND', async () => {
    const res = await request(app)
      .post('/api/meals/khong-ton-tai/items')
      .set('Authorization', `Bearer ${token}`)
      .send({ foodId: 1, quantity: 100 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('MEAL_NOT_FOUND');
  });
});

describe('GET /health', () => {
  test('Server phản hồi trạng thái ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
