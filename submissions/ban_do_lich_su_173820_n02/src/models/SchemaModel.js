const bcrypt = require('bcryptjs');
const { all, get, initializeDatabaseConnection, run } = require('../config/database');
const { seedSampleData } = require('./SeedModel');

const EVENT_TYPES = [
    ['quan-su', 'Quân sự', '⚔️'],
    ['chinh-tri', 'Chính trị', '🏛️'],
    ['ngoai-giao', 'Ngoại giao', '🤝'],
    ['van-hoa-nghe-thuat', 'Văn hóa nghệ thuật', '🎭'],
    ['giao-duc-khoa-cu', 'Giáo dục khoa cử', '📚'],
    ['ton-giao-tin-nguong', 'Tôn giáo tín ngưỡng', '🪷'],
    ['kinh-te-thuong-mai', 'Kinh tế thương mại', '💰'],
    ['phap-luat-hanh-chinh', 'Pháp luật hành chính', '⚖️'],
    ['thien-tai-dich-benh', 'Thiên tai dịch bệnh', '🌪️'],
    ['xay-dung-kien-truc', 'Xây dựng kiến trúc', '🏯'],
    ['khoa-hoc-ky-thuat', 'Khoa học kỹ thuật', '🧭'],
];

function assertIdentifier(value) {
    if (!/^[A-Za-z0-9_]+$/.test(value)) {
        throw new Error(`Ten dinh danh SQL khong hop le: ${value}`);
    }
}

async function ensureColumns(table, columns) {
    assertIdentifier(table);
    const rows = await all(`PRAGMA table_info(${table})`);
    const existing = new Set(rows.map((row) => row.name));

    for (const column of columns) {
        if (!existing.has(column.name)) {
            await run(`ALTER TABLE ${table} ADD COLUMN ${column.definition}`);
        }
    }
}

async function ensureIndex(table, indexName, definition) {
    assertIdentifier(table);
    assertIdentifier(indexName);
    await run(`CREATE INDEX IF NOT EXISTS ${indexName} ON ${table} (${definition})`);
}

async function seedEventTypes() {
    for (const [id, ten, icon] of EVENT_TYPES) {
        await run(
            `INSERT INTO loai_su_kien (id, ten, icon)
             VALUES (?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET ten = excluded.ten, icon = excluded.icon`,
            [id, ten, icon]
        );
    }
}

async function syncEventTypesFromEvents() {
    await run(`INSERT OR IGNORE INTO loai_su_kien (id, ten, icon)
        SELECT DISTINCT loai, REPLACE(loai, '-', ' '), ''
        FROM su_kien
        WHERE loai IS NOT NULL AND TRIM(loai) <> ''`);
}

async function syncLocationsFromCurrentData() {
    await run(`INSERT OR IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT vi_tri_mo_ta, lat, lng
        FROM su_kien
        WHERE vi_tri_mo_ta IS NOT NULL
          AND TRIM(vi_tri_mo_ta) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);

    await run(`INSERT OR IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT que_quan, lat, lng
        FROM nhan_vat
        WHERE que_quan IS NOT NULL
          AND TRIM(que_quan) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);
}

async function seedDefaultAdmin() {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hoTen = process.env.ADMIN_NAME || 'Quan tri vien';

    const existing = await get('SELECT id FROM nguoi_dung WHERE username = ?', [username]);
    if (existing) return;

    const passwordHash = await bcrypt.hash(password, 10);
    await run(
        `INSERT INTO nguoi_dung (username, password_hash, ho_ten, vai_tro)
         VALUES (?, ?, ?, 'admin')`,
        [username, passwordHash, hoTen]
    );

    console.log(`Da tao tai khoan admin mac dinh: ${username}/${password}`);
}

async function initializeDatabase() {
    await initializeDatabaseConnection();

    await run(`CREATE TABLE IF NOT EXISTS loai_su_kien (
        id   TEXT PRIMARY KEY,
        ten  TEXT NOT NULL,
        icon TEXT DEFAULT ''
    )`);

    await run(`CREATE TABLE IF NOT EXISTS su_kien (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        nam_bat_dau  INTEGER NOT NULL,
        nam_ket_thuc INTEGER NULL,
        loai         TEXT NOT NULL REFERENCES loai_su_kien(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        ten          TEXT NOT NULL,
        phu_de       TEXT DEFAULT '',
        mo_ta        TEXT NOT NULL,
        ket_qua      TEXT NULL,
        lat          REAL NULL,
        lng          REAL NULL,
        vi_tri_mo_ta TEXT DEFAULT '',
        nguon        TEXT DEFAULT '',
        hinh_anh     TEXT DEFAULT '',
        tags         TEXT NULL,
        trang_thai   TEXT DEFAULT 'da-xuat-ban',
        parent_id    INTEGER NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        ngay_tao     TEXT DEFAULT CURRENT_TIMESTAMP,
        ngay_sua     TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    await run(`CREATE TABLE IF NOT EXISTS nhan_vat (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        ten      TEXT NOT NULL UNIQUE,
        mo_ta    TEXT NULL,
        nam_sinh INTEGER NULL,
        nam_mat  INTEGER NULL,
        que_quan TEXT DEFAULT '',
        lat      REAL NULL,
        lng      REAL NULL,
        icon     TEXT DEFAULT ''
    )`);

    await ensureColumns('nhan_vat', [
        { name: 'que_quan', definition: "que_quan TEXT DEFAULT ''" },
        { name: 'lat', definition: 'lat REAL NULL' },
        { name: 'lng', definition: 'lng REAL NULL' },
        { name: 'icon', definition: "icon TEXT DEFAULT ''" },
    ]);

    await ensureColumns('su_kien', [
        { name: 'trang_thai', definition: "trang_thai TEXT DEFAULT 'da-xuat-ban'" },
        { name: 'parent_id', definition: 'parent_id INTEGER NULL REFERENCES su_kien(id) ON DELETE CASCADE' },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS sk_nv (
        sk_id   INTEGER NOT NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        nv_id   INTEGER NOT NULL REFERENCES nhan_vat(id) ON DELETE CASCADE,
        vai_tro TEXT DEFAULT '',
        PRIMARY KEY (sk_id, nv_id)
    )`);

    await run(`CREATE TABLE IF NOT EXISTS dien_bien_su_kien (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        sk_id     INTEGER NOT NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        thu_tu    INTEGER DEFAULT 0,
        thoi_gian TEXT DEFAULT '',
        tieu_de   TEXT NOT NULL,
        ket_qua   TEXT DEFAULT '',
        ghi_chu   TEXT NULL
    )`);

    await run(`CREATE TABLE IF NOT EXISTS dia_danh (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        ten     TEXT NOT NULL UNIQUE,
        lat     REAL NOT NULL,
        lng     REAL NOT NULL,
        ghi_chu TEXT DEFAULT ''
    )`);

    await run(`CREATE TABLE IF NOT EXISTS nguoi_dung (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        username      TEXT NOT NULL UNIQUE,
        email         TEXT NULL,
        password_hash TEXT NOT NULL,
        ho_ten        TEXT DEFAULT '',
        vai_tro       TEXT NOT NULL DEFAULT 'user',
        trang_thai    TEXT NOT NULL DEFAULT 'active',
        ngay_tao      TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    await ensureColumns('nguoi_dung', [
        { name: 'email', definition: 'email TEXT NULL' },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS gop_y (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        ten        TEXT DEFAULT '',
        email      TEXT DEFAULT '',
        loai       TEXT DEFAULT 'gop-y',
        noi_dung   TEXT NOT NULL,
        sk_id      INTEGER NULL REFERENCES su_kien(id) ON DELETE SET NULL,
        trang_thai TEXT DEFAULT 'moi',
        ngay_tao   TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    await run(`CREATE TABLE IF NOT EXISTS quiz_cau_hoi (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        chu_de      TEXT NOT NULL DEFAULT 'nha-tran',
        de_so       INTEGER NOT NULL DEFAULT 1,
        cau_hoi     TEXT NOT NULL,
        dap_an_a    TEXT NOT NULL,
        dap_an_b    TEXT NOT NULL,
        dap_an_c    TEXT NOT NULL,
        dap_an_d    TEXT NOT NULL,
        dap_an_dung TEXT NOT NULL,
        giai_thich  TEXT NULL,
        do_kho      TEXT DEFAULT 'trung-binh',
        sk_id       INTEGER NULL REFERENCES su_kien(id) ON DELETE SET NULL,
        trang_thai  TEXT DEFAULT 'da-xuat-ban',
        ngay_tao    TEXT DEFAULT CURRENT_TIMESTAMP,
        ngay_sua    TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    await ensureColumns('quiz_cau_hoi', [
        { name: 'de_so', definition: 'de_so INTEGER NOT NULL DEFAULT 1' },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS lich_su_quiz (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id   INTEGER NOT NULL REFERENCES nguoi_dung(id) ON DELETE CASCADE,
        chu_de    TEXT NOT NULL DEFAULT 'nha-tran',
        de_so     INTEGER NOT NULL,
        tong_cau  INTEGER NOT NULL,
        so_dung   INTEGER NOT NULL,
        ngay_lam  TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    await seedEventTypes();
    await ensureIndex('su_kien', 'idx_su_kien_nam', 'nam_bat_dau');
    await ensureIndex('su_kien', 'idx_su_kien_loai', 'loai');
    await ensureIndex('su_kien', 'idx_su_kien_trang_thai', 'trang_thai');
    await ensureIndex('su_kien', 'idx_su_kien_parent', 'parent_id');
    await ensureIndex('dien_bien_su_kien', 'idx_dien_bien_sk', 'sk_id, thu_tu');
    await ensureIndex('dia_danh', 'idx_dia_danh_ten', 'ten');
    await ensureIndex('nhan_vat', 'idx_nhan_vat_ten', 'ten');
    await ensureIndex('nguoi_dung', 'idx_nguoi_dung_email', 'email');
    await ensureIndex('gop_y', 'idx_gop_y_trang_thai', 'trang_thai, ngay_tao');
    await ensureIndex('quiz_cau_hoi', 'idx_quiz_chu_de', 'chu_de, trang_thai');
    await ensureIndex('quiz_cau_hoi', 'idx_quiz_de_so', 'chu_de, de_so');
    await ensureIndex('lich_su_quiz', 'idx_lich_su_quiz_user', 'user_id, ngay_lam');

    await syncEventTypesFromEvents();
    await syncLocationsFromCurrentData();
    await seedDefaultAdmin();

    if (process.env.SEED_SAMPLE !== '0') {
        await seedSampleData();
    }
}

module.exports = {
    initializeDatabase,
};
