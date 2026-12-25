import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.resolve(__dirname, '..');
const PG_DIR = path.join(BACKEND_DIR, 'data', `test-pgdata-${Date.now()}`);
const PORT = 5077;
const BASE = `http://127.0.0.1:${PORT}/api`;

let server;
let adminToken;
let tenantToken;

async function req(p, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

before(async () => {
  server = spawn(process.execPath, ['src/index.js'], {
    cwd: BACKEND_DIR,
    env: { ...process.env, PORT: String(PORT), PGLITE_DIR: PG_DIR },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  for (let i = 0; i < 180; i += 1) {
    try {
      const r = await fetch(`${BASE}/health`);
      if (r.ok) break;
    } catch { /* wait */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  const a = await req('/auth/login', { method: 'POST', body: { username: 'admin', password: 'admin123' } });
  assert.equal(a.status, 200);
  adminToken = a.data.token;

  const t = await req('/auth/login', { method: 'POST', body: { username: 'tenant01', password: '123456' } });
  assert.equal(t.status, 200);
  tenantToken = t.data.token;
});

after(() => {
  server?.kill();
  setTimeout(() => fs.rmSync(PG_DIR, { recursive: true, force: true }), 400);
});

describe('Câu 8: Toàn vẹn dữ liệu, Đồng thời & Phân quyền (NFR09, NFR10)', () => {
  it('Chặn truy cập không có token (401) và chặn tenant gọi API của admin (403)', async () => {
    const noAuth = await req('/invoices');
    assert.equal(noAuth.status, 401);

    const forbiddenContract = await req('/contracts', {
      method: 'POST',
      token: tenantToken,
      body: { room_id: 4, tenant_id: 11, start_date: '2026-12-01', end_date: '2027-12-01' },
    });
    assert.equal(forbiddenContract.status, 403);

    const forbiddenGenerate = await req('/invoices/generate', {
      method: 'POST',
      token: tenantToken,
      body: { period: '2026-12' },
    });
    assert.equal(forbiddenGenerate.status, 403);

    const forbiddenStats = await req('/stats/dashboard', { token: tenantToken });
    assert.equal(forbiddenStats.status, 403);
  });

  it('Tenant chỉ xem được hóa đơn của chính mình; xem hóa đơn phòng khác trả 403', async () => {
    const allAdmin = await req('/invoices', { token: adminToken });
    const myInv = await req('/invoices', { token: tenantToken });
    assert.equal(myInv.status, 200);
    assert.ok(myInv.data.items.length > 0);
    assert.ok(myInv.data.items.every((i) => i.room_code === 'P101'));

    const otherInv = allAdmin.data.items.find((i) => i.room_code !== 'P101');
    assert.ok(otherInv);
    const res = await req(`/invoices/${otherInv.id}`, { token: tenantToken });
    assert.equal(res.status, 403);
  });

  it('Ràng buộc toàn vẹn: không cho xóa phòng đang cho thuê hoặc đã có lịch sử hợp đồng (409)', async () => {
    const rooms = await req('/rooms', { token: adminToken });
    const occupied = rooms.data.find((r) => r.status === 'occupied');
    const delOccupied = await req(`/rooms/${occupied.id}`, { method: 'DELETE', token: adminToken });
    assert.equal(delOccupied.status, 409);
  });

  it('Chống race condition khi lập 2 hợp đồng đồng thời cho cùng 1 phòng trống', async () => {
    const rooms = await req('/rooms', { token: adminToken });
    const available = rooms.data.find((r) => r.status === 'available');
    assert.ok(available);
    const payload = {
      room_id: available.id,
      tenant_id: 11,
      start_date: '2026-12-01',
      end_date: '2027-12-01',
      monthly_rent: available.base_price,
      deposit: available.base_price,
      occupants: 1,
    };
    const [r1, r2] = await Promise.all([
      req('/contracts', { method: 'POST', token: adminToken, body: payload }),
      req('/contracts', { method: 'POST', token: adminToken, body: payload }),
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);
  });

  it('Chống race condition & trả vượt công nợ khi xác nhận thanh toán đồng thời', async () => {
    const invs = await req('/invoices?status=unpaid', { token: adminToken });
    const unpaid = invs.data.items[0];
    assert.ok(unpaid);

    // Gửi 2 request thanh toán toàn bộ cùng lúc
    const [p1, p2] = await Promise.all([
      req(`/invoices/${unpaid.id}/payments`, {
        method: 'POST',
        token: adminToken,
        body: { amount: unpaid.remaining, method: 'transfer', note: 'Test đồng thời 1' },
      }),
      req(`/invoices/${unpaid.id}/payments`, {
        method: 'POST',
        token: adminToken,
        body: { amount: unpaid.remaining, method: 'transfer', note: 'Test đồng thời 2' },
      }),
    ]);
    const statuses = [p1.status, p2.status].sort();
    assert.deepEqual(statuses, [201, 409]);

    const afterInv = await req(`/invoices/${unpaid.id}`, { token: adminToken });
    assert.equal(afterInv.data.paid_amount, unpaid.total);
    assert.equal(afterInv.data.status, 'paid');
  });
});

describe('Câu 9: Kiểm thử hợp đồng API (Validation, Idempotency, Status Codes)', () => {
  it('POST /api/contracts — từ chối dữ liệu sai (end_date <= start_date -> 400)', async () => {
    const res = await req('/contracts', {
      method: 'POST',
      token: adminToken,
      body: { room_id: 7, tenant_id: 11, start_date: '2026-12-10', end_date: '2026-12-01' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /Ngày kết thúc/);
  });

  it('POST /api/invoices/generate — idempotent khi gọi lặp lại cùng một kỳ', async () => {
    const bad = await req('/invoices/generate', { method: 'POST', token: adminToken, body: { period: '2026/12' } });
    assert.equal(bad.status, 400);

    const invs = await req('/invoices', { token: adminToken });
    const existingPeriod = invs.data.items[0].period;
    const repeat = await req('/invoices/generate', { method: 'POST', token: adminToken, body: { period: existingPeriod } });
    assert.equal(repeat.status, 201);
    assert.equal(repeat.data.created.length, 0);
    assert.ok(repeat.data.existing >= 1);
  });

  it('POST /api/invoices/:id/payments — trả từng đợt (partial) và chặn số tiền vượt nợ (400)', async () => {
    const invs = await req('/invoices?status=unpaid', { token: adminToken });
    const target = invs.data.items[0];
    assert.ok(target);

    const over = await req(`/invoices/${target.id}/payments`, {
      method: 'POST',
      token: adminToken,
      body: { amount: target.remaining + 500000, method: 'cash' },
    });
    assert.equal(over.status, 400);

    const partial = await req(`/invoices/${target.id}/payments`, {
      method: 'POST',
      token: adminToken,
      body: { amount: 1000000, method: 'cash', note: 'Đợt 1' },
    });
    assert.equal(partial.status, 201);
    assert.equal(partial.data.status, 'partial');
    assert.equal(partial.data.paid_amount, 1000000);
  });

  it('POST /api/auth/logout — hủy phiên đăng nhập (tăng token_version -> token cũ trả 401)', async () => {
    const login = await req('/auth/login', { method: 'POST', body: { username: 'tenant02', password: '123456' } });
    assert.equal(login.status, 200);
    const out = await req('/auth/logout', { method: 'POST', token: login.data.token });
    assert.equal(out.status, 200);
    const reuse = await req('/auth/me', { token: login.data.token });
    assert.equal(reuse.status, 401);
  });
});
