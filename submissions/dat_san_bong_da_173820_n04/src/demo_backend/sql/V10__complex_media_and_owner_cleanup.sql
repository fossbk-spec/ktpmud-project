-- =============================================================================
-- V10: Add complex media columns (description, image_url) and retire
--      legacy owner@soccerbooker.vn account cleanly without breaking FKs.
-- =============================================================================

ALTER TABLE pitch_complexes ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE pitch_complexes ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Reassign complexes owned by owner@soccerbooker.vn to owner2@soccerbooker.vn
UPDATE pitch_complexes
SET owner_user_id = (SELECT user_id FROM users WHERE email = 'owner2@soccerbooker.vn' LIMIT 1),
    updated_at = NOW()
WHERE owner_user_id = (SELECT user_id FROM users WHERE email = 'owner@soccerbooker.vn' LIMIT 1)
  AND EXISTS (SELECT 1 FROM users WHERE email = 'owner2@soccerbooker.vn');

-- Deactivate owner@soccerbooker.vn (user_status enum uses CLOSED for retired accounts)
UPDATE users
SET status = 'CLOSED',
    updated_at = NOW()
WHERE email = 'owner@soccerbooker.vn';
