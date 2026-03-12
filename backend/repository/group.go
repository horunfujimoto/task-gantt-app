package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type GroupRepo struct {
	db *sqlx.DB
}

func NewGroupRepo(db *sqlx.DB) *GroupRepo {
	return &GroupRepo{db: db}
}

func (r *GroupRepo) GetAll() ([]model.Group, error) {
	var groups []model.Group
	err := r.db.Select(&groups, "SELECT * FROM groups ORDER BY name")
	if err != nil {
		return nil, err
	}
	return groups, nil
}

func (r *GroupRepo) GetByID(id string) (*model.Group, error) {
	var g model.Group
	err := r.db.Get(&g, "SELECT * FROM groups WHERE id = $1", id)
	if err != nil {
		return nil, err
	}
	return &g, nil
}

func (r *GroupRepo) Create(name string) (*model.Group, error) {
	var g model.Group
	err := r.db.Get(&g, "INSERT INTO groups (name) VALUES ($1) RETURNING *", name)
	if err != nil {
		return nil, err
	}
	return &g, nil
}

func (r *GroupRepo) Update(id, name string) (*model.Group, error) {
	var g model.Group
	err := r.db.Get(&g, "UPDATE groups SET name = $1 WHERE id = $2 RETURNING *", name, id)
	if err != nil {
		return nil, err
	}
	return &g, nil
}

func (r *GroupRepo) Delete(id string) error {
	_, err := r.db.Exec("DELETE FROM groups WHERE id = $1", id)
	return err
}
