package model

import "time"

type LeaveRecord struct {
	ID        string    `json:"id" db:"id"`
	UserID    string    `json:"user_id" db:"user_id"`
	LeaveDate string    `json:"leave_date" db:"leave_date"`
	LeaveType string    `json:"leave_type" db:"leave_type"`
	Hours     float64   `json:"hours" db:"hours"`
	Note      *string   `json:"note" db:"note"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
}
