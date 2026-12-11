-- =============================================================================
-- V7: Dedicated Bach Khoa Pitch Owner (owner_bk@soccerbooker.vn),
--     4 x 7v7 pitches (Sân 1, Sân 2, Sân 3, Sân 4),
--     and venue_services table with "Thuê bóng" (100,000 VND)
-- =============================================================================

-- 1. Create dedicated Bach Khoa owner account (Password: Demo@123)
INSERT INTO users (email, phone, password_hash, full_name, status, email_verified_at)
VALUES (
  'owner_bk@soccerbooker.vn',
  '0912000001',
  '$2a$10$Ej0xlqLEdt8r/A./LMeCl.TtLpNajJOmcMKH7gLyk0UFYFHzAiSVW',
  'Chủ sân Bóng đá Bách Khoa',
  'ACTIVE',
  NOW()
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON r.code IN ('CLIENT', 'PITCH_OWNER')
WHERE u.email = 'owner_bk@soccerbooker.vn'
ON CONFLICT DO NOTHING;

-- 2. Transfer complex_id = 1 (Cụm Sân Bóng Đá Bách Khoa) exclusively to owner_bk
UPDATE pitch_complexes
SET owner_user_id = (SELECT user_id FROM users WHERE email = 'owner_bk@soccerbooker.vn' LIMIT 1),
    updated_at = NOW()
WHERE complex_id = 1;

INSERT INTO owner_bank_accounts (owner_user_id, bank_name, account_number, account_holder, is_default)
SELECT u.user_id, 'Vietcombank', '1029384756', 'CHU SAN BONG DA BACH KHOA', TRUE
FROM users u
WHERE u.email = 'owner_bk@soccerbooker.vn'
  AND NOT EXISTS (
    SELECT 1 FROM owner_bank_accounts oba WHERE oba.owner_user_id = u.user_id
  );

-- 3. Update Bach Khoa (complex_id = 1) to 4 x 7v7 pitches: Sân 1, Sân 2, Sân 3, Sân 4
UPDATE pitches
SET pitch_name = 'Sân 1', pitch_type = '7v7', deposit_amount = 200000, status = 'ACTIVE', updated_at = NOW()
WHERE pitch_id = 1 AND complex_id = 1;

UPDATE pitches
SET pitch_name = 'Sân 2', pitch_type = '7v7', deposit_amount = 200000, status = 'ACTIVE', updated_at = NOW()
WHERE pitch_id = 2 AND complex_id = 1;

INSERT INTO pitches (complex_id, pitch_name, pitch_type, surface_type, deposit_amount, status)
SELECT 1, v.name, '7v7', 'Cỏ nhân tạo FIFA', 200000, 'ACTIVE'
FROM (VALUES ('Sân 3'), ('Sân 4')) AS v(name)
WHERE NOT EXISTS (
  SELECT 1 FROM pitches p WHERE p.complex_id = 1 AND p.pitch_name = v.name
);

-- Ensure all 4 Bach Khoa pitches have 7x6 weekly slot pricing (copied from Sân 1)
INSERT INTO pitch_weekly_slots (pitch_id, day_of_week, time_slot_id, price, is_active)
SELECT p.pitch_id, ws.day_of_week, ws.time_slot_id, ws.price, TRUE
FROM pitches p
CROSS JOIN (
  SELECT DISTINCT ON (day_of_week, time_slot_id) day_of_week, time_slot_id, price
  FROM pitch_weekly_slots
  WHERE pitch_id = 1
) ws
WHERE p.complex_id = 1
  AND p.pitch_name IN ('Sân 1', 'Sân 2', 'Sân 3', 'Sân 4')
  AND NOT EXISTS (
    SELECT 1 FROM pitch_weekly_slots existing
    WHERE existing.pitch_id = p.pitch_id
      AND existing.day_of_week = ws.day_of_week
      AND existing.time_slot_id = ws.time_slot_id
  );

-- 4. Create venue_services table and add "Thuê bóng" (100,000 VND) for Bach Khoa
CREATE TABLE IF NOT EXISTS venue_services (
    service_id   BIGSERIAL PRIMARY KEY,
    complex_id   BIGINT NOT NULL REFERENCES pitch_complexes(complex_id) ON DELETE CASCADE,
    name         VARCHAR(120) NOT NULL,
    description  TEXT NULL,
    price        NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    unit         VARCHAR(40) NOT NULL DEFAULT 'lượt',
    status       VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venue_services_complex ON venue_services (complex_id, status);

INSERT INTO venue_services (complex_id, name, description, price, unit, status)
SELECT 1, 'Thuê bóng', 'Thuê bóng thi đấu tiêu chuẩn (size 5)', 100000, 'lượt', 'ACTIVE'
WHERE NOT EXISTS (
  SELECT 1 FROM venue_services WHERE complex_id = 1 AND name = 'Thuê bóng'
);
