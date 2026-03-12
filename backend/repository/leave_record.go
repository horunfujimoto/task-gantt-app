package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type LeaveRecordRepo struct {
	db *sqlx.DB
}

func NewLeaveRecordRepo(db *sqlx.DB) *LeaveRecordRepo {
	return &LeaveRecordRepo{db: db}
}

func (r *LeaveRecordRepo) GetByUserAndDateRange(userID, startDate, endDate string) ([]model.LeaveRecord, error) {
	var records []model.LeaveRecord
	err := r.db.Select(&records, `
		SELECT id, user_id, leave_date::text as leave_date, leave_type, hours, note, created_at, updated_at
		FROM leave_records
		WHERE user_id = $1 AND leave_date >= $2 AND leave_date <= $3
		ORDER BY leave_date`,
		userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	return records, nil
}

func (r *LeaveRecordRepo) GetByUserAndDates(userID string, dates []string) ([]model.LeaveRecord, error) {
	if len(dates) == 0 {
		return nil, nil
	}
	query, args, err := sqlx.In(
		"SELECT id, user_id, leave_date::text as leave_date, leave_type, hours, note, created_at, updated_at FROM leave_records WHERE user_id = ? AND leave_date::text IN (?)",
		userID, dates)
	if err != nil {
		return nil, err
	}
	query = r.db.Rebind(query)
	var records []model.LeaveRecord
	err = r.db.Select(&records, query, args...)
	if err != nil {
		return nil, err
	}
	return records, nil
}

func (r *LeaveRecordRepo) Upsert(userID, leaveDate, leaveType string, hours float64, note *string) (*model.LeaveRecord, error) {
	var record model.LeaveRecord
	err := r.db.Get(&record, `
		INSERT INTO leave_records (user_id, leave_date, leave_type, hours, note)
		VALUES ($1, $2, $3, $4, $5)
		ON CONFLICT (user_id, leave_date) DO UPDATE
		SET leave_type = $3, hours = $4, note = $5, updated_at = NOW()
		RETURNING id, user_id, leave_date::text as leave_date, leave_type, hours, note, created_at, updated_at`,
		userID, leaveDate, leaveType, hours, note)
	if err != nil {
		return nil, err
	}
	return &record, nil
}

func (r *LeaveRecordRepo) Delete(id string) error {
	_, err := r.db.Exec("DELETE FROM leave_records WHERE id = $1", id)
	return err
}

func (r *LeaveRecordRepo) DeleteByUserAndDate(userID, leaveDate string) error {
	_, err := r.db.Exec("DELETE FROM leave_records WHERE user_id = $1 AND leave_date = $2", userID, leaveDate)
	return err
}
