'use strict';

/**
 * Lamsu Backend — Automated Unit & Business Logic Test Suite
 * Zero external runtime dependencies (uses Node.js built-in node:test & node:assert/strict).
 * Tests production modules directly:
 *   - src/common/k.js
 *   - src/core/error.response.js
 *   - src/core/success.response.js
 *   - src/middleware/auth.middleware.js
 *   - src/feature/table/table.service.js
 *   - src/feature/order/order.service.js
 *
 * Run:
 *   node --test --experimental-test-coverage tests/business_logic.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const path = require('node:path');
const crypto = require('node:crypto');
const { performance } = require('node:perf_hooks');

const SRC_ROOT = path.resolve(__dirname, '../src');

// --- Deterministic 24-hex ObjectId helpers ---
const OID = {
    admin: '65a000000000000000000001',
    manager1: '65a000000000000000000002',
    manager2: '65a000000000000000000003',
    staff1: '65a000000000000000000004',
    guest1: '65a000000000000000000005',
    guest2: '65a000000000000000000006',
    branch1: '65b000000000000000000001',
    branch2: '65b000000000000000000002',
    table1: '65c000000000000000000001',
    table2: '65c000000000000000000002',
    tableInactive: '65c000000000000000000003',
    menuPromo: '65d000000000000000000001',
    menuNormal: '65d000000000000000000002',
    menuSoldOut: '65d000000000000000000003',
    order1: '65e000000000000000000001',
    item1: '65f000000000000000000001',
    item2: '65f000000000000000000002',
    hist1: '660000000000000000000001'
};

let seqCounter = 100;
const nextOid = () => `6610000000000000000${String(++seqCounter).padStart(5, '0')}`;

// --- In-memory DB state resettable between tests ---
const db = {
    auths: [],
    branches: [],
    tables: [],
    tableHistories: [],
    menus: [],
    orders: []
};

function makeOrderDoc(raw) {
    const doc = { ...raw };
    doc.items = (raw.items || []).map((it) => ({
        _id: it._id || nextOid(),
        ...it
    }));
    doc.items.id = function (id) {
        return this.find((x) => String(x._id) === String(id)) || null;
    };
    doc.save = async function () {
        const idx = db.orders.findIndex((o) => String(o._id) === String(this._id));
        if (idx >= 0) db.orders[idx] = this;
        else db.orders.push(this);
        return this;
    };
    return doc;
}

function makeTableDoc(raw) {
    const doc = { ...raw };
    doc.save = async function () {
        const idx = db.tables.findIndex((t) => String(t._id) === String(this._id));
        if (idx >= 0) db.tables[idx] = this;
        else db.tables.push(this);
        return this;
    };
    doc.toJSON = function () {
        const { save, toJSON, toObject, ...rest } = this;
        return { ...rest };
    };
    doc.toObject = doc.toJSON;
    return doc;
}

function makeQuery(result) {
    const q = {
        _res: result,
        populate() { return q; },
        sort() { return q; },
        select() { return q; },
        skip() { return q; },
        limit() { return q; },
        lean() { return q; },
        then(resolve, reject) {
            return Promise.resolve(q._res).then(resolve, reject);
        }
    };
    return q;
}

function matchesFilter(doc, filter = {}) {
    for (const [key, val] of Object.entries(filter)) {
        if (key === 'items.status') {
            const allowed = val && val.$in ? val.$in : [val];
            if (!Array.isArray(doc.items) || !doc.items.some((i) => allowed.includes(i.status))) {
                return false;
            }
            continue;
        }
        const docVal = doc[key];
        if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
            if ('$in' in val) {
                const list = val.$in.map(String);
                if (!list.includes(String(docVal))) return false;
            }
            if ('$ne' in val) {
                if (String(docVal) === String(val.$ne)) return false;
            }
            if ('$gte' in val && new Date(docVal) < new Date(val.$gte)) return false;
            if ('$lt' in val && new Date(docVal) >= new Date(val.$lt)) return false;
            if ('$lte' in val && new Date(docVal) > new Date(val.$lte)) return false;
        } else if (val === null) {
            if (docVal !== null && docVal !== undefined) return false;
        } else {
            if (String(docVal) !== String(val)) return false;
        }
    }
    return true;
}

function resetDb() {
    db.branches = [
        { _id: OID.branch1, branchCode: 'CN01', name: 'Lamsu Ha Noi' },
        { _id: OID.branch2, branchCode: 'CN02', name: 'Lamsu HCM' }
    ];
    db.auths = [
        { _id: OID.admin, role: 'admin', email: 'admin@gmail.com' },
        { _id: OID.manager1, role: 'manager', email: 'manager1@gmail.com', branchId: OID.branch1 },
        { _id: OID.manager2, role: 'manager', email: 'manager2@gmail.com', branchId: OID.branch2 },
        { _id: OID.staff1, role: 'staff', email: 'staff1@gmail.com', branchId: OID.branch1 },
        { _id: OID.guest1, role: 'guest', username: 'table01', branchId: OID.branch1, tableId: OID.table1, displayName: 'Ban 01', status: 'active' },
        { _id: OID.guest2, role: 'guest', username: 'table02', branchId: OID.branch2, tableId: OID.table2, displayName: 'Ban 02', status: 'active' }
    ];
    db.tables = [
        makeTableDoc({ _id: OID.table1, tableNumber: 1, capacity: 4, status: 'available', branchId: OID.branch1, currentCustomer: null, reservation: null }),
        makeTableDoc({ _id: OID.table2, tableNumber: 2, capacity: 4, status: 'available', branchId: OID.branch2, currentCustomer: null, reservation: null }),
        makeTableDoc({ _id: OID.tableInactive, tableNumber: 9, capacity: 4, status: 'inactive', branchId: OID.branch1, currentCustomer: null, reservation: null })
    ];
    db.tableHistories = [];
    db.menus = [
        { _id: OID.menuPromo, name: 'Bo Bit Tet', price: 250000, discountPrice: 199000, unit: 'phan', isAvailable: true, isDeleted: false },
        { _id: OID.menuNormal, name: 'Tra Dao Cam Sa', price: 45000, discountPrice: 0, unit: 'ly', isAvailable: true, isDeleted: false },
        { _id: OID.menuSoldOut, name: 'Tom Hum Nuong', price: 650000, discountPrice: null, unit: 'con', isAvailable: false, isDeleted: false }
    ];
    db.orders = [];
}

// --- Lightweight offline stubs for external packages & Mongoose models ---
const jwtStub = {
    sign(payload, secret) {
        const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
        const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
        return `hdr.${body}.${sig}`;
    },
    verify(token, secret) {
        const parts = String(token || '').split('.');
        if (parts.length !== 3) throw new Error('jwt malformed');
        const expected = crypto.createHmac('sha256', secret).update(parts[1]).digest('base64url');
        if (parts[2] !== expected) throw new Error('invalid signature');
        const parsed = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
        if (parsed.exp && Date.now() / 1000 > parsed.exp) throw new Error('jwt expired');
        return parsed;
    }
};

const mongooseStub = {
    Types: {
        ObjectId: {
            isValid: (v) => typeof v === 'string' && /^[a-fA-F0-9]{24}$/.test(v)
        }
    }
};

const bcryptStub = {
    hash: async (plain) => `hashed:${plain}`,
    compare: async (plain, hashed) => hashed === `hashed:${plain}`
};

const mockModels = {
    auth: {
        findById: (id) => makeQuery(db.auths.find((a) => String(a._id) === String(id)) || null),
        find: (f) => makeQuery(db.auths.filter((a) => matchesFilter(a, f))),
        findOne: (f) => makeQuery(db.auths.find((a) => matchesFilter(a, f)) || null)
    },
    branch: {
        findById: (id) => makeQuery(db.branches.find((b) => String(b._id) === String(id)) || null)
    },
    table: {
        findById: (id) => makeQuery(db.tables.find((t) => String(t._id) === String(id)) || null),
        find: (f) => makeQuery(db.tables.filter((t) => matchesFilter(t, f))),
        findOne: (f) => makeQuery(db.tables.find((t) => matchesFilter(t, f)) || null),
        create: async (data) => {
            const doc = makeTableDoc({ _id: nextOid(), ...data });
            db.tables.push(doc);
            return doc;
        },
        findByIdAndUpdate: async (id, update) => {
            const t = db.tables.find((x) => String(x._id) === String(id));
            if (t) Object.assign(t, update);
            return t || null;
        },
        findByIdAndDelete: async (id) => {
            const idx = db.tables.findIndex((x) => String(x._id) === String(id));
            if (idx >= 0) return db.tables.splice(idx, 1)[0];
            return null;
        }
    },
    tablehistory: {
        findOne: (f) => makeQuery(db.tableHistories.find((h) => matchesFilter(h, f)) || null),
        create: async (data) => {
            const doc = { _id: nextOid(), endTime: null, ...data };
            db.tableHistories.push(doc);
            return doc;
        },
        updateMany: async (filter, update) => {
            let modifiedCount = 0;
            for (const h of db.tableHistories) {
                if (matchesFilter(h, filter)) {
                    Object.assign(h, update.$set || update);
                    modifiedCount++;
                }
            }
            return { modifiedCount };
        }
    },
    menu: {
        find: (f) => makeQuery(db.menus.filter((m) => matchesFilter(m, f)))
    },
    order: {
        find: (f) => makeQuery(db.orders.filter((o) => matchesFilter(o, f))),
        findOne: (f) => makeQuery(db.orders.find((o) => matchesFilter(o, f)) || null),
        findById: (id) => makeQuery(db.orders.find((o) => String(o._id) === String(id)) || null),
        countDocuments: async (f) => db.orders.filter((o) => matchesFilter(o, f)).length,
        create: async (data) => {
            const doc = makeOrderDoc({ _id: nextOid(), createdAt: new Date(), ...data });
            db.orders.push(doc);
            return doc;
        }
    }
};

// Intercept module loading only for external libs & model files
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
    if (request === 'jsonwebtoken') return jwtStub;
    if (request === 'mongoose') return mongooseStub;
    if (request === 'bcrypt') return bcryptStub;
    if (request.endsWith('models/auth.model')) return mockModels.auth;
    if (request.endsWith('models/branch.model')) return mockModels.branch;
    if (request.endsWith('models/table.model')) return mockModels.table;
    if (request.endsWith('models/tablehistory.model')) return mockModels.tablehistory;
    if (request.endsWith('models/menu.model')) return mockModels.menu;
    if (request.endsWith('models/order.model')) return mockModels.order;
    return originalLoad.call(this, request, parent, isMain);
};

// Load REAL production modules
const K = require(path.join(SRC_ROOT, 'common/k.js'));
const { ErrorResponse, BadRequestError, ConflictError, NotFoundError } = require(path.join(SRC_ROOT, 'core/error.response.js'));
const { SuccessResponse } = require(path.join(SRC_ROOT, 'core/success.response.js'));
const { verifyToken } = require(path.join(SRC_ROOT, 'middleware/auth.middleware.js'));
const tableService = require(path.join(SRC_ROOT, 'feature/table/table.service.js'));
const orderService = require(path.join(SRC_ROOT, 'feature/order/order.service.js'));

// =========================================================================
// SUITE 1: Core Constants, Response Wrappers & JWT Auth Middleware
// =========================================================================

test('TC-01: Core constants & response envelopes return standardized HTTP/App codes', () => {
    assert.deepEqual(K.ROLES, ['admin', 'manager', 'staff', 'guest']);
    const err = new ConflictError({ message: 'Duplicate', code: K.CODE_DATA_EXISTS });
    assert.equal(err.statusCode, 409);
    assert.equal(err.code, K.CODE_DATA_EXISTS);
    const nf = new NotFoundError({ message: 'Missing', code: K.CODE_DATA_NOT_FOUND });
    assert.equal(nf.statusCode, 404);

    let sentStatus = null;
    let sentBody = null;
    const mockRes = {
        status(s) { sentStatus = s; return this; },
        json(b) { sentBody = b; return this; }
    };
    new SuccessResponse({ message: 'OK', data: { ok: true } }).send(mockRes);
    assert.equal(sentStatus, 200);
    assert.equal(sentBody.status, 'success');
    assert.deepEqual(sentBody.data, { ok: true });
});

test('TC-02: verifyToken rejects requests missing Authorization header (401)', () => {
    let passedErr = null;
    verifyToken({ headers: {} }, {}, (err) => { passedErr = err; });
    assert.ok(passedErr instanceof ErrorResponse);
    assert.equal(passedErr.statusCode, K.STATUS_UNAUTHORIZED);
    assert.equal(passedErr.code, K.CODE_TOKEN_INVALID);
});

test('TC-03: verifyToken rejects tampered or expired JWT (401)', () => {
    let passedErr = null;
    verifyToken({ headers: { authorization: 'Bearer invalid.jwt.sig' } }, {}, (err) => { passedErr = err; });
    assert.ok(passedErr instanceof ErrorResponse);
    assert.equal(passedErr.statusCode, 401);

    const expiredToken = jwtStub.sign({ idUser: OID.admin, role: 'admin', exp: Math.floor(Date.now() / 1000) - 60 }, 'lamsu_secret');
    let expErr = null;
    verifyToken({ headers: { authorization: `Bearer ${expiredToken}` } }, {}, (err) => { expErr = err; });
    assert.ok(expErr instanceof ErrorResponse);
    assert.equal(expErr.statusCode, 401);
});

test('TC-04: verifyToken decodes valid Bearer JWT and attaches req.user', () => {
    const token = jwtStub.sign({ idUser: OID.manager1, role: 'manager' }, 'lamsu_secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    let nextCalledWith = 'NOT_CALLED';
    verifyToken(req, {}, (err) => { nextCalledWith = err; });
    assert.equal(nextCalledWith, undefined);
    assert.equal(req.user.idUser, OID.manager1);
    assert.equal(req.user.role, 'manager');
});

// =========================================================================
// SUITE 2: Table Management, Branch Isolation & IDOR Protection
// =========================================================================

test('TC-05: Manager getTables is strictly scoped to own branchId (cross-branch isolation)', async () => {
    resetDb();
    const tables = await tableService.getTables({
        requester: { idUser: OID.manager1, role: 'manager' },
        branchId: OID.branch2 // spoofed branchId must be ignored
    });
    assert.ok(tables.length > 0);
    assert.ok(tables.every((t) => String(t.branchId) === OID.branch1));
});

test('TC-06: IDOR protection — Manager CN01 cannot check-in table belonging to CN02', async () => {
    resetDb();
    await assert.rejects(
        () => tableService.checkInTable({
            id: OID.table2,
            customerName: 'Khach CN02',
            customerCount: 4,
            requester: { idUser: OID.manager1, role: 'manager' }
        }),
        (err) => err instanceof BadRequestError && err.code === K.CODE_UNAUTHORIZED_ACTION
    );
});

test('TC-07: checkInTable transitions available -> occupied, stores customer & opens TableHistory', async () => {
    resetDb();
    const updated = await tableService.checkInTable({
        id: OID.table1,
        customerName: 'Khach Demo A',
        customerCount: 3,
        requester: { idUser: OID.manager1, role: 'manager' }
    });
    assert.equal(updated.status, 'occupied');
    assert.equal(updated.currentCustomer.customerName, 'Khach Demo A');
    assert.equal(updated.currentCustomer.customerCount, 3);
    assert.equal(db.tableHistories.length, 1);
    assert.equal(db.tableHistories[0].endTime, null);
});

test('TC-08: reserveTable rejects occupied table with 409 ConflictError', async () => {
    resetDb();
    await tableService.checkInTable({
        id: OID.table1,
        customerName: 'Khach Dang Ngoi',
        requester: { idUser: OID.manager1, role: 'manager' }
    });
    await assert.rejects(
        () => tableService.reserveTable({
            id: OID.table1,
            customerName: 'Khach Dat Truoc',
            requester: { idUser: OID.manager1, role: 'manager' }
        }),
        (err) => err instanceof ConflictError && err.statusCode === 409
    );
});

test('TC-09: IDOR protection — Guest tablet01 can read own table01 but is denied table02', async () => {
    resetDb();
    const ownTable = await tableService.getTableById({
        id: OID.table1,
        requester: { idUser: OID.guest1, role: 'guest' }
    });
    assert.equal(String(ownTable._id), OID.table1);

    await assert.rejects(
        () => tableService.getTableById({
            id: OID.table2,
            requester: { idUser: OID.guest1, role: 'guest' }
        }),
        (err) => err instanceof BadRequestError && err.code === K.CODE_UNAUTHORIZED_ACTION
    );
});

// =========================================================================
// SUITE 3: Order Creation, Server-side Pricing, KDS & Payment Settlement
// =========================================================================

test('TC-10: createOrAppendOrder enforces server-side pricing (discountPrice > 0) and ignores guest spoofed tableId', async () => {
    resetDb();
    const order = await orderService.createOrAppendOrder({
        tableId: OID.table2, // spoofed tableId — must be overridden by guest1's own table1
        items: [
            { menuId: OID.menuPromo, quantity: 2, price: 1 }, // tampered client price = 1 must be ignored
            { menuId: OID.menuNormal, quantity: 1 }
        ],
        note: 'It cay',
        user: { idUser: OID.guest1, role: 'guest' }
    });

    assert.equal(String(order.tableId), OID.table1);
    assert.equal(String(order.branchId), OID.branch1);
    assert.equal(order.status, 'serving');
    // 2 * 199,000 + 1 * 45,000 = 443,000
    assert.equal(order.totalAmount, 443000);
    assert.equal(order.finalAmount, 443000);
    assert.equal(db.tables.find((t) => String(t._id) === OID.table1).status, 'occupied');
});

test('TC-11: createOrAppendOrder rejects sold-out menu item (isAvailable = false)', async () => {
    resetDb();
    await assert.rejects(
        () => orderService.createOrAppendOrder({
            tableId: OID.table1,
            items: [{ menuId: OID.menuSoldOut, quantity: 1 }],
            user: { idUser: OID.manager1, role: 'manager' }
        }),
        (err) => err instanceof BadRequestError && err.code === K.CODE_INVALID_FORMAT
    );
});

test('TC-12: Calling createOrAppendOrder on serving table appends items & recalculates totals', async () => {
    resetDb();
    const first = await orderService.createOrAppendOrder({
        tableId: OID.table1,
        items: [{ menuId: OID.menuPromo, quantity: 1 }],
        user: { idUser: OID.guest1, role: 'guest' }
    });
    assert.equal(first.totalAmount, 199000);

    const appended = await orderService.createOrAppendOrder({
        tableId: OID.table1,
        items: [{ menuId: OID.menuNormal, quantity: 2 }],
        note: 'Them da',
        user: { idUser: OID.guest1, role: 'guest' }
    });
    assert.equal(String(appended._id), String(first._id));
    assert.equal(appended.items.length, 2);
    // 199,000 + 2 * 45,000 = 289,000
    assert.equal(appended.totalAmount, 289000);
    assert.equal(appended.finalAmount, 289000);
});

test('TC-13: KDS updateOrderItemStatus to cancelled recalculates order totalAmount accurately', async () => {
    resetDb();
    const order = await orderService.createOrAppendOrder({
        tableId: OID.table1,
        items: [
            { menuId: OID.menuPromo, quantity: 1 },
            { menuId: OID.menuNormal, quantity: 2 }
        ],
        user: { idUser: OID.guest1, role: 'guest' }
    });

    const promoItem = order.items[0];
    const updated = await orderService.updateOrderItemStatus({
        orderId: order._id,
        itemId: promoItem._id,
        status: 'cancelled',
        user: { idUser: OID.staff1, role: 'staff' }
    });
    assert.equal(updated.totalAmount, 90000);
    assert.equal(updated.finalAmount, 90000);
});

test('TC-14: IDOR protection — Guest tablet02 cannot pay order belonging to tablet01', async () => {
    resetDb();
    const order = await orderService.createOrAppendOrder({
        tableId: OID.table1,
        items: [{ menuId: OID.menuNormal, quantity: 1 }],
        user: { idUser: OID.guest1, role: 'guest' }
    });

    await assert.rejects(
        () => orderService.payOrder({
            orderId: order._id,
            paymentMethod: 'banking',
            user: { idUser: OID.guest2, role: 'guest' }
        }),
        (err) => err instanceof BadRequestError && err.code === K.CODE_UNAUTHORIZED_ACTION
    );
});

test('TC-15: payOrder settles bill, closes TableHistory, releases table to available, and cancelOrder blocks staff', async () => {
    resetDb();
    const order = await orderService.createOrAppendOrder({
        tableId: OID.table1,
        items: [{ menuId: OID.menuPromo, quantity: 2 }],
        user: { idUser: OID.guest1, role: 'guest' }
    });

    // Staff cannot cancel whole order
    await assert.rejects(
        () => orderService.cancelOrder({
            orderId: order._id,
            reason: 'Thu huy',
            user: { idUser: OID.staff1, role: 'staff' }
        }),
        (err) => err instanceof BadRequestError && err.code === K.CODE_UNAUTHORIZED_ACTION
    );

    // Pay with VietQR banking and 18,000 VND discount
    const paid = await orderService.payOrder({
        orderId: order._id,
        paymentMethod: 'banking',
        discountAmount: 18000,
        user: { idUser: OID.guest1, role: 'guest' }
    });

    assert.equal(paid.status, 'paid');
    assert.equal(paid.paymentMethod, 'banking');
    assert.equal(paid.totalAmount, 398000);
    assert.equal(paid.finalAmount, 380000);
    assert.ok(paid.paidAt instanceof Date);

    // Table automatically released & history closed
    const table1 = db.tables.find((t) => String(t._id) === OID.table1);
    assert.equal(table1.status, 'available');
    assert.equal(table1.currentCustomer, null);
    assert.ok(db.tableHistories[0].endTime instanceof Date);
});

test('TC-16: Micro-benchmark (200 iterations of createOrAppendOrder + payOrder lifecycle)', async () => {
    const samples = [];
    for (let i = 0; i < 200; i++) {
        resetDb();
        const t0 = performance.now();
        const ord = await orderService.createOrAppendOrder({
            tableId: OID.table1,
            items: [{ menuId: OID.menuPromo, quantity: 1 }, { menuId: OID.menuNormal, quantity: 2 }],
            user: { idUser: OID.guest1, role: 'guest' }
        });
        await orderService.payOrder({
            orderId: ord._id,
            paymentMethod: 'banking',
            user: { idUser: OID.guest1, role: 'guest' }
        });
        samples.push(performance.now() - t0);
    }
    samples.sort((a, b) => a - b);
    const p50 = samples[Math.floor(samples.length * 0.50)];
    const p95 = samples[Math.floor(samples.length * 0.95)];
    const p99 = samples[Math.floor(samples.length * 0.99)];
    console.log(`[BENCHMARK] 200 full order+pay lifecycles: P50=${p50.toFixed(3)}ms | P95=${p95.toFixed(3)}ms | P99=${p99.toFixed(3)}ms`);
    assert.ok(p95 < 50, `Expected P95 < 50ms, got ${p95}ms`);
});
