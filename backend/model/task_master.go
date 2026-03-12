package model

import "time"

type TaskMaster struct {
	ID               string    `json:"id" db:"id"`
	Name             string    `json:"name" db:"name"`
	Color            *string   `json:"color" db:"color"`
	SortOrder        int       `json:"sort_order" db:"sort_order"`
	IsActive         bool      `json:"is_active" db:"is_active"`
	MiddleCategoryID *string   `json:"middle_category_id" db:"middle_category_id"`
	CreatedAt        time.Time `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time `json:"updated_at" db:"updated_at"`
}
