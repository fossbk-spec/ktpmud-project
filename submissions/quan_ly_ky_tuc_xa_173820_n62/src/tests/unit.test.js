'use strict';

/**
 * src/tests/unit.test.js
 * Kiem thu don vi truc tiep tren cac module that:
 * - backend/seedData.js
 * - backend/audit.js
 * - backend/store.js
 * - backend/server.js (helper validation & mapping)
 *
 * Chay: npm test (hoac node --test tests/unit.test.js)
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createSeedData, generateRandomPassword } = require('../backend/seedData');
const { AuditLogger } = require('../backend/audit');
const {
  KTXStore,
  compareRoomAsc,
  sortAndSyncRoomsStudents,
  buildVietQRUrl,
} = require('../backend/store');
const {
  hashPassword,
  sanitizeStudent,
  validateStudentRow,
  calcBillTotal,
  isValidImageDataUrl,
  monthToPeriod,
  periodToMonth,
} = require('../backend/server');

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'ktx-unit-'));
}

describe('Unit Tests - He thong Quan ly KTX B5 HUST', () => {
  it('UT-01: createSeedData tao dung 18 phong, 100 SV synthetic va khong dung mat khau cung', () => {
    const seed = createSeedData({ NODE_ENV: 'test', MANAGER_USERNAME: 'mgr_test' });
    assert.equal(seed.rooms.length, 18);
    assert.equal(seed.students.length, 100);
    assert.equal(seed.managerAccount.username, 'mgr_test');
    assert.ok(seed.managerAccount.password.length >= 12);
    assert.ok(seed.students.every((s) => s.mssv.startsWith('SV_DEMO_')));
    assert.ok(generateRandomPassword(16).length === 16);
  });

  it('UT-02: compareRoomAsc va sortAndSyncRoomsStudents sap xep phong va cap nhat trang thai day/trong', () => {
    assert.ok(compareRoomAsc('B5-101', 'B5-102') < 0);
    assert.ok(compareRoomAsc('B5-102', 'B5-201') < 0);

    const data = {
      rooms: [
        { id: 'B5-102', floor: 1, capacity: 2, status: 'Còn trống' },
        { id: 'B5-202', floor: 2, capacity: 6, status: 'Đang bảo trì' },
      ],
      students: [
        { mssv: 'SV_DEMO_002', room: 'B5-102', status: 'Đang ở' },
        { mssv: 'SV_DEMO_001', room: 'B5-102', status: 'Đang ở' },
      ],
    };

    sortAndSyncRoomsStudents(data);
    assert.equal(data.rooms.find((r) => r.id === 'B5-102').status, 'Đã đầy');
    assert.equal(data.rooms.find((r) => r.id === 'B5-202').status, 'Đang bảo trì');
    assert.equal(data.students[0].mssv, 'SV_DEMO_001');
  });

  it('UT-03: buildVietQRUrl sinh URL dung so tien va chan hoa don <= 0', () => {
    const qr = buildVietQRUrl({ id: 'HD1001', room: 'B5-101', month: '11/2026', roomFee: 800000, utilFee: 350000 });
    assert.equal(qr.totalAmount, 1150000);
    assert.ok(qr.url.includes('amount=1150000'));
    assert.ok(qr.transferInfo.includes('B5-101'));
    assert.ok(qr.transferInfo.includes('T112026'));
    assert.throws(() => buildVietQRUrl({ id: 'HD0', room: 'B5-101', month: '11/2026', roomFee: 0, utilFee: 0 }));
  });

  it('UT-04: hashPassword, sanitizeStudent va chuyen doi ky hoa don hoat dong chinh xac', () => {
    const h1 = hashPassword('test_pw_123');
    assert.equal(h1, hashPassword('test_pw_123'));
    assert.equal(h1.length, 64);

    const safe = sanitizeStudent({ student_id: 'SV_DEMO_01', password: 'secret', password_hash: h1, password_salt: 'salt' });
    assert.equal('password' in safe, false);
    assert.equal('password_hash' in safe, false);
    assert.equal('password_salt' in safe, false);

    assert.equal(monthToPeriod('11/2026'), '2026-11');
    assert.equal(periodToMonth('2026-11'), '11/2026');
  });

  it('UT-05: validateStudentRow, calcBillTotal va isValidImageDataUrl kiem tra dau vao dung chuan', () => {
    assert.deepEqual(
      validateStudentRow({
        student_id: 'SV_DEMO_02',
        full_name: 'Sinh vien Mau 02',
        email: 'demo02@example.test',
        phone: '0900000002',
      }),
      { ok: true }
    );
    assert.equal(validateStudentRow({ student_id: 'SV_DEMO_03', full_name: 'Test', email: 'sai-email' }).ok, false);
    assert.equal(
      validateStudentRow({ student_id: 'SV_DEMO_04', full_name: 'Test', email: 'a@example.test', phone: '12345' }).ok,
      false
    );

    assert.equal(calcBillTotal(800000, 320000, 100000), 1220000);
    assert.throws(() => calcBillTotal(800000, -1000, 100000));

    assert.equal(isValidImageDataUrl('data:image/png;base64,iVBORw0KGgo=').ok, true);
    assert.equal(isValidImageDataUrl('data:application/pdf;base64,JVBERi0x').status, 415);
    assert.equal(isValidImageDataUrl('data:application/x-msdownload;base64,TVqQ').status, 415);
    const oversized = 'data:image/png;base64,' + 'A'.repeat(2 * 1024 * 1024);
    assert.equal(isValidImageDataUrl(oversized).status, 413);
  });

  it('UT-06: AuditLogger ghi JSONL, loc dung va xuat CSV UTF-8 BOM', () => {
    const tmp = makeTempDir();
    try {
      const logFile = path.join(tmp, 'audit.jsonl');
      const logger = new AuditLogger(logFile);
      logger.record({ actor: 'mgr_1', role: 'manager', action: 'LOGIN', resource: 'auth', outcome: 'SUCCESS' });
      logger.record({ actor: 'sv_1', role: 'student', action: 'RBAC_DENIED', resource: 'reset', outcome: 'DENIED' });

      assert.equal(logger.query({ outcome: 'DENIED' }).length, 1);
      const csv = logger.toCSV();
      assert.ok(csv.startsWith('\uFEFFID,Timestamp_UTC'));
      assert.ok(csv.includes('RBAC_DENIED'));

      const reloaded = new AuditLogger(logFile);
      assert.equal(reloaded.query().length, 2);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('UT-07: KTXStore phan quyen RBAC va chan sinh vien tu duyet hoa don / reset / doc audit', () => {
    const tmp = makeTempDir();
    try {
      const store = new KTXStore({
        dbFile: path.join(tmp, 'db.json'),
        auditFile: path.join(tmp, 'audit.jsonl'),
        env: {
          NODE_ENV: 'test',
          MANAGER_USERNAME: 'mgr_unit',
          MANAGER_PASSWORD: 'pw_mgr_unit',
          DEMO_STUDENT_PASSWORD: 'pw_sv_unit',
        },
      });

      const svLogin = store.login('SV_DEMO_001', 'pw_sv_unit');
      assert.ok(svLogin && svLogin.token);
      assert.equal(svLogin.token.length, 48);
      assert.equal(svLogin.db.students.length, 1);
      assert.equal(svLogin.db.managerAccount.password, '');

      const tampered = JSON.parse(JSON.stringify(svLogin.db));
      tampered.bills[0].status = 'Đã thanh toán';
      assert.throws(() => store.syncUpdate(svLogin.user, tampered), (err) => err.statusCode === 403);
      assert.throws(() => store.reset(svLogin.user), (err) => err.statusCode === 403);
      assert.throws(() => store.getAuditLogs(svLogin.user), (err) => err.statusCode === 403);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
