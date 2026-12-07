-- =============================================================================
-- V6: Seed Demo Account #2 (owner2@soccerbooker.vn & client2@soccerbooker.vn)
-- Password for both: Demo@123
-- =============================================================================

INSERT INTO users (email, phone, password_hash, full_name, status, email_verified_at)
VALUES
  (
    'owner2@soccerbooker.vn',
    '0912000002',
    '$2a$10$Ej0xlqLEdt8r/A./LMeCl.TtLpNajJOmcMKH7gLyk0UFYFHzAiSVW',
    'Chủ sân Demo 2 (Mỹ Đình)',
    'ACTIVE',
    NOW()
  ),
  (
    'client2@soccerbooker.vn',
    '0987000002',
    '$2a$10$Ej0xlqLEdt8r/A./LMeCl.TtLpNajJOmcMKH7gLyk0UFYFHzAiSVW',
    'Khách hàng Demo 2',
    'ACTIVE',
    NOW()
  )
ON CONFLICT (email) DO NOTHING;

-- Assign roles for owner2 (CLIENT + PITCH_OWNER) and client2 (CLIENT)
INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON r.code IN ('CLIENT', 'PITCH_OWNER')
WHERE u.email = 'owner2@soccerbooker.vn'
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON r.code = 'CLIENT'
WHERE u.email = 'client2@soccerbooker.vn'
ON CONFLICT DO NOTHING;

-- Assign complexes 2 & 3 to owner2 only if owner2 does not own any complex yet (multi-owner isolation)
UPDATE pitch_complexes
SET owner_user_id = (SELECT user_id FROM users WHERE email = 'owner2@soccerbooker.vn' LIMIT 1),
    updated_at = NOW()
WHERE complex_id IN (2, 3)
  AND NOT EXISTS (
    SELECT 1 FROM pitch_complexes pc2
    JOIN users u2 ON u2.user_id = pc2.owner_user_id
    WHERE u2.email = 'owner2@soccerbooker.vn'
  );

-- Ensure owner2 has a default bank account for deposit QR
INSERT INTO owner_bank_accounts (owner_user_id, bank_name, account_number, account_holder, is_default)
SELECT u.user_id, 'Techcombank', '190368686868', 'CHU SAN DEMO 2 MY DINH', TRUE
FROM users u
WHERE u.email = 'owner2@soccerbooker.vn'
  AND NOT EXISTS (
    SELECT 1 FROM owner_bank_accounts oba WHERE oba.owner_user_id = u.user_id
  );
