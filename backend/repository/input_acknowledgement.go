package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type InputAckRepo struct {
	db *sqlx.DB
}

func NewInputAckRepo(db *sqlx.DB) *InputAckRepo {
	return &InputAckRepo{db: db}
}

func (r *InputAckRepo) GetByUserAndDates(userID string, dates []string) ([]model.InputAcknowledgement, error) {
	if len(dates) == 0 {
		return nil, nil
	}
	query, args, err := sqlx.In(
		"SELECT * FROM input_acknowledgements WHERE user_id = ? AND work_date::text IN (?)",
		userID, dates)
	if err != nil {
		return nil, err
	}
	query = r.db.Rebind(query)
	var acks []model.InputAcknowledgement
	err = r.db.Select(&acks, query, args...)
	if err != nil {
		return nil, err
	}
	return acks, nil
}

func (r *InputAckRepo) Create(userID, workDate string) error {
	_, err := r.db.Exec(`
		INSERT INTO input_acknowledgements (user_id, work_date)
		VALUES ($1, $2)
		ON CONFLICT (user_id, work_date) DO NOTHING`,
		userID, workDate)
	return err
}

func (r *InputAckRepo) GetByUsersAndDateRange(userIDs []string, startDate, endDate string) ([]model.InputAcknowledgement, error) {
	if len(userIDs) == 0 {
		return nil, nil
	}
	query, args, err := sqlx.In(
		"SELECT * FROM input_acknowledgements WHERE user_id IN (?) AND work_date >= ? AND work_date <= ?",
		userIDs, startDate, endDate)
	if err != nil {
		return nil, err
	}
	query = r.db.Rebind(query)
	var acks []model.InputAcknowledgement
	err = r.db.Select(&acks, query, args...)
	if err != nil {
		return nil, err
	}
	return acks, nil
}
