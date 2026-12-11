-- Optional contact fields for existing staff. No historical employee data is rewritten.
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number varchar(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email varchar(254);
