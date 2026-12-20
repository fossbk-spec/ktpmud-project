'use strict';

/**
 * src/tests/e2e.test.js
 * Kiem thu E2E tu dong (tu khoi tao server tam tren cong ngau nhien va don dep sau khi chay).
 * Kiem tra ca:
 *  - API dong bo cho Frontend SPA (/api/health, /api/auth/*, /api/sync, /api/reset, /api/audit-logs*)
 *  - REST API /api/v1/* theo dac ta ERD trong bao cao (TC-01..TC-12, NEG-01..NEG-05)
 *  - Bao mat phuc vu file tinh (khong cho truy cap /backend/server.js)
 *
 * Chay: npm test (hoac node --test tests/e2e.test.js)
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../backend/server');

const TEST_MGR_USER = 'quanly_test';
const TEST_MGR_PASS = 'MgrTestPass@2026';
const TEST_SV_PASS = 'SvTestPass@2026';

let server;
let tmpDir;
let baseUrl;
let managerToken = '';
let studentToken = '';

async function req(method, endpoint, body = null, token = '') {
  const headers = {};
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, headers: res.headers };
}

describe('E2E Tests - KTX B5 HUST (SPA Sync API + REST API /api/v1)', () => {
  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ktx-e2e-'));
    const app = createApp({
      dbFile: path.join(tmpDir, 'db.json'),
      auditFile: path.join(tmpDir, 'audit.jsonl'),
      env: {
        NODE_ENV: 'test',
        MANAGER_USERNAME: TEST_MGR_USER,
        MANAGER_PASSWORD: TEST_MGR_PASS,
        MANAGER_EMAIL: 'manager.test@sis.hust.edu.vn',
        DEMO_STUDENT_PASSWORD: TEST_SV_PASS,
      },
    });
    server = app.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const mgrLogin = await req('POST', '/api/v1/auth/login', {
      username: TEST_MGR_USER,
      password: TEST_MGR_PASS,
    });
    assert.equal(mgrLogin.status, 200);
    managerToken = mgrLogin.data.token;

    const svLogin = await req('POST', '/api/v1/auth/login', {
      username: 'SV_DEMO_001',
      password: TEST_SV_PASS,
    });
    assert.equal(svLogin.status, 200);
    studentToken = svLogin.data.token;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('E2E-00: Phuc vu frontend/index.html (200) va chan truy cap backend source (404)', async () => {
    const home = await req('GET', '/');
    assert.equal(home.status, 200);
    assert.ok(String(home.data).includes('html'));

    const leak = await req('GET', '/backend/server.js');
    assert.equal(leak.status, 404);
  });

  it('E2E-01: Health check & chan truy cap khi thieu/sai token (401)', async () => {
    const health = await req('GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.rooms, 18);
    assert.equal(health.data.students, 100);

    const noToken = await req('GET', '/api/v1/rooms');
    assert.equal(noToken.status, 401);

    const badToken = await req('GET', '/api/sync', null, 'invalid-token');
    assert.equal(badToken.status, 401);
  });

  it('E2E-02 (TC-05 & NEG-04): RBAC chan sinh vien truy cap endpoint quan tri va tu duyet hoa don', async () => {
    const svStudents = await req('GET', '/api/v1/students', null, studentToken);
    assert.equal(svStudents.status, 403);

    const svReset = await req('POST', '/api/reset', {}, studentToken);
    assert.equal(svReset.status, 403);

    const svAudit = await req('GET', '/api/audit-logs', null, studentToken);
    assert.equal(svAudit.status, 403);

    const syncRes = await req('GET', '/api/sync', null, studentToken);
    assert.equal(syncRes.status, 200);
    assert.equal(syncRes.data.db.students.length, 1);

    const tampered = JSON.parse(JSON.stringify(syncRes.data.db));
    tampered.bills[0].status = 'Đã thanh toán';
    const denyBill = await req('PUT', '/api/sync', { db: tampered }, studentToken);
    assert.equal(denyBill.status, 403);
  });

  it('E2E-03 (NEG-01 & NEG-02): Nap Excel rollback khi loi dinh dang va chan xep vao phong day', async () => {
    const badImport = await req(
      'POST',
      '/api/v1/students/import',
      {
        students: [
          { student_id: 'SV_RB_01', full_name: 'SV Rollback 1', email: 'rb1@example.test', room_id: 'B5-306' },
          { student_id: 'SV_RB_02', full_name: 'SV Rollback 2', email: 'email-sai', room_id: 'B5-306' },
        ],
      },
      managerToken
    );
    assert.equal(badImport.status, 400);

    const verifyRb = await req('GET', '/api/v1/students?q=SV_RB_01', null, managerToken);
    assert.equal(verifyRb.status, 200);
    assert.equal(verifyRb.data.data.length, 0);

    // B5-102 co suc chua 4/4 (da day)
    const fullRoom = await req(
      'POST',
      '/api/v1/students/import',
      {
        students: [
          { student_id: 'SV_FULL_01', full_name: 'SV Phong Day', email: 'full1@example.test', room_id: 'B5-102' },
        ],
      },
      managerToken
    );
    assert.equal(fullRoom.status, 409);
  });

  it('E2E-04 (TC-03, TC-04 & NEG-03): Hoa don VietQR va chan trung ky hoa don', async () => {
    const qr = await req('GET', '/api/v1/bills/HD1001/vietqr', null, studentToken);
    assert.equal(qr.status, 200);
    assert.equal(qr.data.total_amount, 1150000);
    assert.ok(String(qr.data.transfer_note || '').includes('HD1001'));
    assert.ok(qr.data.qr_url.includes('img.vietqr.io'));

    const dup = await req(
      'POST',
      '/api/v1/bills',
      {
        room_id: 'B5-101',
        billing_period: '2026-11',
        room_fee: 800000,
        electricity_fee: 350000,
        water_fee: 0,
      },
      managerToken
    );
    assert.equal(dup.status, 409);

    const paid = await req(
      'PATCH',
      '/api/v1/bills/HD1001/status',
      { payment_status: 'PAID' },
      managerToken
    );
    assert.equal(paid.status, 200);
    assert.equal(paid.data.data.payment_status, 'PAID');
  });

  it('E2E-05 (TC-02, TC-09 & NEG-05): Bao hong kem anh sai dinh dang (415) va dung dinh dang (201 -> DONE)', async () => {
    const badImg = await req(
      'POST',
      '/api/v1/repairs',
      {
        category: 'Điện',
        description: 'Đèn trần phòng tắm bị chập chờn cần kiểm tra',
        image_data: 'data:application/pdf;base64,JVBERi0x',
      },
      studentToken
    );
    assert.equal(badImg.status, 415);

    const created = await req(
      'POST',
      '/api/v1/repairs',
      {
        category: 'Điện',
        description: 'Đèn trần phòng tắm bị chập chờn cần thay mới',
        image_data: 'data:image/png;base64,iVBORw0KGgo=',
      },
      studentToken
    );
    assert.equal(created.status, 201);
    assert.equal(created.data.data.status, 'NEW');

    const repairId = created.data.data.repair_id;
    const updated = await req(
      'PATCH',
      `/api/v1/repairs/${repairId}`,
      { status: 'DONE', manager_reply: 'ok' },
      managerToken
    );
    assert.equal(updated.status, 400);

    const done = await req(
      'PATCH',
      `/api/v1/repairs/${repairId}`,
      { status: 'DONE', manager_reply: 'Đã thay bóng đèn mới xong.' },
      managerToken
    );
    assert.equal(done.status, 200);
    assert.equal(done.data.data.status, 'DONE');
  });

  it('E2E-06 (TC-10, TC-12, Audit CSV & Backup/Restore)', async () => {
    const fb = await req(
      'POST',
      '/api/v1/feedbacks',
      { category: 'FEEDBACK', title: 'Đề xuất ánh sáng hành lang', content: 'Bổ sung thêm đèn cảm biến tầng 1.' },
      studentToken
    );
    assert.equal(fb.status, 201);

    const notice = await req(
      'POST',
      '/api/v1/notices',
      { title: 'Lịch cắt nước bảo trì', content: 'Bảo trì đường ống từ 14h đến 16h.', priority: 'URGENT' },
      managerToken
    );
    assert.equal(notice.status, 201);

    const auditCsv = await req('GET', '/api/audit-logs/export', null, managerToken);
    assert.equal(auditCsv.status, 200);
    assert.ok(String(auditCsv.data).includes('RBAC_DENIED'));

    const bkp = await req('GET', '/api/v1/system/backup', null, managerToken);
    assert.equal(bkp.status, 200);
    assert.ok(Array.isArray(bkp.data.backup.rooms));

    const restore = await req('POST', '/api/v1/system/restore', { backup: bkp.data.backup }, managerToken);
    assert.equal(restore.status, 200);

    const healthAfter = await req('GET', '/api/health');
    assert.equal(healthAfter.data.students, 100);
  });
});
