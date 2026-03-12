package model

import "time"

type WorkEntry struct {
	ID           string     `json:"id" db:"id"`
	UserID       string     `json:"user_id" db:"user_id"`
	TaskMasterID string     `json:"task_master_id" db:"task_master_id"`
	WorkDate     string     `json:"work_date" db:"work_date"`
	Effort       int        `json:"effort" db:"effort"`
	Memo         *string    `json:"memo" db:"memo"`
	StartTime    *string    `json:"start_time" db:"start_time"`
	SortOrder    int        `json:"sort_order" db:"sort_order"`
	CreatedAt    time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at" db:"updated_at"`
}

type WorkEntryWithTask struct {
	WorkEntry
	TaskMasterName  string  `json:"task_master_name" db:"task_master_name"`
	TaskMasterColor *string `json:"task_master_color" db:"task_master_color"`
}
