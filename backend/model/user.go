package model

import "time"

type User struct {
	ID               string    `json:"id" db:"id"`
	Username         string    `json:"username" db:"username"`
	PasswordHash     string    `json:"-" db:"password_hash"`
	DisplayName      string    `json:"display_name" db:"display_name"`
	Role             string    `json:"role" db:"role"`
	GroupID          *string   `json:"group_id" db:"group_id"`
	DailyTargetHours float64   `json:"daily_target_hours" db:"daily_target_hours"`
	InputStartDate   *string   `json:"input_start_date" db:"input_start_date"`
	CreatedAt        time.Time `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time `json:"updated_at" db:"updated_at"`
}

type UserWithGroup struct {
	User
	GroupName *string `json:"group_name" db:"group_name"`
}
