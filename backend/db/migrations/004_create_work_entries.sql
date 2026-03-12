CREATE TABLE IF NOT EXISTS work_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_master_id UUID NOT NULL REFERENCES task_masters(id) ON DELETE RESTRICT,
    work_date DATE NOT NULL,
    effort INTEGER NOT NULL DEFAULT 0,
    memo TEXT,
    start_time TIME,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_work_entries_user_date ON work_entries(user_id, work_date);
CREATE INDEX IF NOT EXISTS idx_work_entries_task_master ON work_entries(task_master_id);
CREATE INDEX IF NOT EXISTS idx_work_entries_work_date ON work_entries(work_date);
