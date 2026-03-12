package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type TaskMasterRepo struct {
	db *sqlx.DB
}

func NewTaskMasterRepo(db *sqlx.DB) *TaskMasterRepo {
	return &TaskMasterRepo{db: db}
}

func (r *TaskMasterRepo) GetActive() ([]model.TaskMaster, error) {
	var tasks []model.TaskMaster
	err := r.db.Select(&tasks, "SELECT * FROM task_masters WHERE is_active = true ORDER BY sort_order, name")
	if err != nil {
		return nil, err
	}
	return tasks, nil
}

func (r *TaskMasterRepo) GetAll() ([]model.TaskMaster, error) {
	var tasks []model.TaskMaster
	err := r.db.Select(&tasks, "SELECT * FROM task_masters ORDER BY sort_order, name")
	if err != nil {
		return nil, err
	}
	return tasks, nil
}

func (r *TaskMasterRepo) GetByID(id string) (*model.TaskMaster, error) {
	var t model.TaskMaster
	err := r.db.Get(&t, "SELECT * FROM task_masters WHERE id = $1", id)
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TaskMasterRepo) Create(name string, color *string, sortOrder int, middleCategoryID *string) (*model.TaskMaster, error) {
	var t model.TaskMaster
	err := r.db.Get(&t, `
		INSERT INTO task_masters (name, color, sort_order, middle_category_id) VALUES ($1, $2, $3, $4) RETURNING *`,
		name, color, sortOrder, middleCategoryID)
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TaskMasterRepo) Update(id, name string, color *string, sortOrder int, middleCategoryID *string) (*model.TaskMaster, error) {
	var t model.TaskMaster
	err := r.db.Get(&t, `
		UPDATE task_masters SET name = $1, color = $2, sort_order = $3, middle_category_id = $4, updated_at = NOW()
		WHERE id = $5 RETURNING *`,
		name, color, sortOrder, middleCategoryID, id)
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TaskMasterRepo) ToggleActive(id string) (*model.TaskMaster, error) {
	var t model.TaskMaster
	err := r.db.Get(&t, `
		UPDATE task_masters SET is_active = NOT is_active, updated_at = NOW()
		WHERE id = $1 RETURNING *`, id)
	if err != nil {
		return nil, err
	}
	return &t, nil
}
