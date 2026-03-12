package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type WorkEntryRepo struct {
	db *sqlx.DB
}

func NewWorkEntryRepo(db *sqlx.DB) *WorkEntryRepo {
	return &WorkEntryRepo{db: db}
}

func (r *WorkEntryRepo) GetByUserAndDate(userID, date string) ([]model.WorkEntryWithTask, error) {
	var entries []model.WorkEntryWithTask
	err := r.db.Select(&entries, `
		SELECT we.*, tm.name as task_master_name, tm.color as task_master_color
		FROM work_entries we
		JOIN task_masters tm ON we.task_master_id = tm.id
		WHERE we.user_id = $1 AND we.work_date = $2
		ORDER BY we.start_time NULLS LAST, we.sort_order, we.created_at`,
		userID, date)
	if err != nil {
		return nil, err
	}
	return entries, nil
}

func (r *WorkEntryRepo) GetByUserAndDateRange(userID, startDate, endDate string) ([]model.WorkEntryWithTask, error) {
	var entries []model.WorkEntryWithTask
	err := r.db.Select(&entries, `
		SELECT we.*, tm.name as task_master_name, tm.color as task_master_color
		FROM work_entries we
		JOIN task_masters tm ON we.task_master_id = tm.id
		WHERE we.user_id = $1 AND we.work_date >= $2 AND we.work_date <= $3
		ORDER BY we.work_date, we.start_time NULLS LAST, we.sort_order, we.created_at`,
		userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	return entries, nil
}

func (r *WorkEntryRepo) GetByID(id string) (*model.WorkEntry, error) {
	var e model.WorkEntry
	err := r.db.Get(&e, "SELECT * FROM work_entries WHERE id = $1", id)
	if err != nil {
		return nil, err
	}
	return &e, nil
}

func (r *WorkEntryRepo) Create(userID, taskMasterID, workDate string, effort int, memo *string, startTime *string, sortOrder int) (*model.WorkEntry, error) {
	var e model.WorkEntry
	err := r.db.Get(&e, `
		INSERT INTO work_entries (user_id, task_master_id, work_date, effort, memo, start_time, sort_order)
		VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
		userID, taskMasterID, workDate, effort, memo, startTime, sortOrder)
	if err != nil {
		return nil, err
	}
	return &e, nil
}

func (r *WorkEntryRepo) Update(id, taskMasterID string, effort int, memo *string, startTime *string, sortOrder int) (*model.WorkEntry, error) {
	var e model.WorkEntry
	err := r.db.Get(&e, `
		UPDATE work_entries SET task_master_id = $1, effort = $2, memo = $3, start_time = $4, sort_order = $5, updated_at = NOW()
		WHERE id = $6 RETURNING *`,
		taskMasterID, effort, memo, startTime, sortOrder, id)
	if err != nil {
		return nil, err
	}
	return &e, nil
}

func (r *WorkEntryRepo) Delete(id string) error {
	_, err := r.db.Exec("DELETE FROM work_entries WHERE id = $1", id)
	return err
}

// Aggregation queries for views

type DailyEffortByTask struct {
	TaskMasterID   string  `db:"task_master_id"`
	TaskMasterName string  `db:"task_master_name"`
	TaskMasterColor *string `db:"task_master_color"`
	WorkDate       string  `db:"work_date"`
	TotalEffort    int     `db:"total_effort"`
}

func (r *WorkEntryRepo) GetDailyEffortByTask(userID, startDate, endDate string) ([]DailyEffortByTask, error) {
	var results []DailyEffortByTask
	err := r.db.Select(&results, `
		SELECT we.task_master_id, tm.name as task_master_name, tm.color as task_master_color,
		       we.work_date::text as work_date, SUM(we.effort) as total_effort
		FROM work_entries we
		JOIN task_masters tm ON we.task_master_id = tm.id
		WHERE we.user_id = $1 AND we.work_date >= $2 AND we.work_date <= $3
		GROUP BY we.task_master_id, tm.name, tm.color, we.work_date
		ORDER BY tm.name, we.work_date`,
		userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	return results, nil
}

type DailyTotal struct {
	WorkDate    string `db:"work_date"`
	TotalEffort int    `db:"total_effort"`
}

func (r *WorkEntryRepo) GetDailyTotals(userID, startDate, endDate string) ([]DailyTotal, error) {
	var results []DailyTotal
	err := r.db.Select(&results, `
		SELECT work_date::text as work_date, SUM(effort) as total_effort
		FROM work_entries
		WHERE user_id = $1 AND work_date >= $2 AND work_date <= $3
		GROUP BY work_date
		ORDER BY work_date`,
		userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	return results, nil
}

func (r *WorkEntryRepo) GetDailyTotalsForUsers(userIDs []string, startDate, endDate string) ([]struct {
	UserID      string `db:"user_id"`
	WorkDate    string `db:"work_date"`
	TotalEffort int    `db:"total_effort"`
}, error) {
	query, args, err := sqlx.In(`
		SELECT user_id, work_date::text as work_date, SUM(effort) as total_effort
		FROM work_entries
		WHERE user_id IN (?) AND work_date >= ? AND work_date <= ?
		GROUP BY user_id, work_date
		ORDER BY user_id, work_date`, userIDs, startDate, endDate)
	if err != nil {
		return nil, err
	}
	query = r.db.Rebind(query)
	var results []struct {
		UserID      string `db:"user_id"`
		WorkDate    string `db:"work_date"`
		TotalEffort int    `db:"total_effort"`
	}
	err = r.db.Select(&results, query, args...)
	if err != nil {
		return nil, err
	}
	return results, nil
}
