CREATE TABLE IF NOT EXISTS leave_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    leave_date DATE NOT NULL,
    leave_type VARCHAR(20) NOT NULL DEFAULT 'full_day',
    hours DECIMAL(3,1) NOT NULL DEFAULT 8.0,
    note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, leave_date)
);

CREATE INDEX IF NOT EXISTS idx_leave_records_user_date ON leave_records(user_id, leave_date);
