-- Add demographic display information without altering existing employees or credentials.
ALTER TABLE users ADD COLUMN gender varchar(20) NOT NULL DEFAULT 'UNDISCLOSED';
ALTER TABLE personnel_requests ADD COLUMN proposed_gender varchar(20);
