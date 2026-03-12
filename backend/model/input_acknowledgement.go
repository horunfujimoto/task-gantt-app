package model

import "time"

type InputAcknowledgement struct {
	ID             string    `json:"id" db:"id"`
	UserID         string    `json:"user_id" db:"user_id"`
	WorkDate       string    `json:"work_date" db:"work_date"`
	AcknowledgedAt time.Time `json:"acknowledged_at" db:"acknowledged_at"`
}
