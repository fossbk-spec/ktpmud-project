-- Keep photos in PostgreSQL so a normal pg_dump also backs them up. Existing users are untouched.
ALTER TABLE users ADD COLUMN avatar_version bigint NOT NULL DEFAULT 0;
CREATE TABLE user_avatars (
  user_id bigint PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  image_data bytea NOT NULL,
  media_type varchar(32) NOT NULL,
  updated_at timestamptz NOT NULL
);
