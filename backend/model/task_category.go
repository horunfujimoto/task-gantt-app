package model

import "time"

type TaskMajorCategory struct {
	ID        string    `json:"id" db:"id"`
	Name      string    `json:"name" db:"name"`
	SortOrder int       `json:"sort_order" db:"sort_order"`
	IsActive  bool      `json:"is_active" db:"is_active"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
}

type TaskMiddleCategory struct {
	ID              string    `json:"id" db:"id"`
	MajorCategoryID string    `json:"major_category_id" db:"major_category_id"`
	Name            string    `json:"name" db:"name"`
	SortOrder       int       `json:"sort_order" db:"sort_order"`
	IsActive        bool      `json:"is_active" db:"is_active"`
	CreatedAt       time.Time `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time `json:"updated_at" db:"updated_at"`
}

// API レスポンス用: 中項目に大項目名を含む
type TaskMiddleCategoryWithMajor struct {
	TaskMiddleCategory
	MajorCategoryName string `json:"major_category_name" db:"major_category_name"`
}

// API レスポンス用: 階層構造
type TaskCategoryTree struct {
	MajorCategory    TaskMajorCategory       `json:"major_category"`
	MiddleCategories []MiddleCategoryWithTasks `json:"middle_categories"`
}

type MiddleCategoryWithTasks struct {
	MiddleCategory TaskMiddleCategory `json:"middle_category"`
	TaskMasters    []TaskMaster       `json:"task_masters"`
}
