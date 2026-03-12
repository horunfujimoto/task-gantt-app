CREATE TABLE IF NOT EXISTS input_acknowledgements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    acknowledged_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, work_date)
);
