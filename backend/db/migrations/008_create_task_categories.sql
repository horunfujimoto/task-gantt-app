-- 大項目
CREATE TABLE IF NOT EXISTS task_major_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 中項目
CREATE TABLE IF NOT EXISTS task_middle_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    major_category_id UUID NOT NULL REFERENCES task_major_categories(id) ON DELETE RESTRICT,
    name VARCHAR(200) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- task_masters に中項目との紐付けを追加（NULLable で既存データに影響なし）
ALTER TABLE task_masters ADD COLUMN IF NOT EXISTS middle_category_id UUID REFERENCES task_middle_categories(id) ON DELETE SET NULL;
