-- =============================================================================
-- V5: Matchmaking Feed (Ghép kèo bóng đá) - Idempotent Migration for Live DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS match_posts (
    post_id          BIGSERIAL PRIMARY KEY,
    author_user_id   BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    author_name      VARCHAR(120) NOT NULL,
    team_name        VARCHAR(120) NOT NULL DEFAULT '',
    team_size        VARCHAR(16) NOT NULL CHECK (team_size IN ('5v5', '7v7', '11v11')),
    venue_id         BIGINT NULL REFERENCES pitch_complexes(complex_id) ON DELETE SET NULL,
    venue_name       VARCHAR(200) NOT NULL,
    has_booked_pitch BOOLEAN NOT NULL DEFAULT FALSE,
    match_date       DATE NOT NULL,
    time_range       VARCHAR(40) NOT NULL,
    skill_level      VARCHAR(20) NOT NULL CHECK (skill_level IN ('FUN', 'AVERAGE', 'GOOD', 'HARD')),
    cost_split       VARCHAR(24) NOT NULL CHECK (cost_split IN ('50_50', '60_40', '70_30', 'LOSER_PAYS', 'NEGOTIABLE')),
    contact_phone    VARCHAR(30) NOT NULL,
    caption          TEXT NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'MATCHED', 'CLOSED')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_match_posts_status_date ON match_posts (status, match_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_posts_author ON match_posts (author_user_id);

CREATE TABLE IF NOT EXISTS match_post_comments (
    comment_id       BIGSERIAL PRIMARY KEY,
    post_id          BIGINT NOT NULL REFERENCES match_posts(post_id) ON DELETE CASCADE,
    author_user_id   BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    author_name      VARCHAR(120) NOT NULL,
    contact_phone    VARCHAR(30) NULL,
    message          TEXT NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_match_post_comments_post ON match_post_comments (post_id, created_at ASC);

-- Seed 2 initial match posts only if table is empty and demo user exists
INSERT INTO match_posts (
    author_user_id, author_name, team_name, team_size, venue_id, venue_name,
    has_booked_pitch, match_date, time_range, skill_level, cost_split,
    contact_phone, caption, status
)
SELECT
    u.user_id,
    u.full_name,
    'FC Bách Khoa K69',
    '7v7',
    (SELECT complex_id FROM pitch_complexes ORDER BY complex_id ASC LIMIT 1),
    COALESCE((SELECT complex_name FROM pitch_complexes ORDER BY complex_id ASC LIMIT 1), 'Sân bóng Đại học Bách khoa'),
    TRUE,
    CURRENT_DATE + INTERVAL '1 day',
    '18:00 - 20:00',
    'AVERAGE',
    '50_50',
    '0987654321',
    'Đội mình đã đặt sẵn sân 7 tối mai khung 18h-20h, cần tìm đối trình độ trung bình giao lưu vui vẻ, đá sạch không vào bóng thô bạo!',
    'OPEN'
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM match_posts)
ORDER BY u.user_id ASC
LIMIT 1;
