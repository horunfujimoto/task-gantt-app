package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type UserRepo struct {
	db *sqlx.DB
}

func NewUserRepo(db *sqlx.DB) *UserRepo {
	return &UserRepo{db: db}
}

func (r *UserRepo) GetByUsername(username string) (*model.User, error) {
	var u model.User
	err := r.db.Get(&u, "SELECT * FROM users WHERE username = $1", username)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepo) GetByID(id string) (*model.User, error) {
	var u model.User
	err := r.db.Get(&u, "SELECT * FROM users WHERE id = $1", id)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepo) GetAll() ([]model.UserWithGroup, error) {
	var users []model.UserWithGroup
	err := r.db.Select(&users, `
		SELECT u.*, g.name as group_name
		FROM users u
		LEFT JOIN groups g ON u.group_id = g.id
		ORDER BY u.display_name`)
	if err != nil {
		return nil, err
	}
	return users, nil
}

func (r *UserRepo) GetByGroupID(groupID string) ([]model.UserWithGroup, error) {
	var users []model.UserWithGroup
	err := r.db.Select(&users, `
		SELECT u.*, g.name as group_name
		FROM users u
		LEFT JOIN groups g ON u.group_id = g.id
		WHERE u.group_id = $1
		ORDER BY u.display_name`, groupID)
	if err != nil {
		return nil, err
	}
	return users, nil
}

func (r *UserRepo) Create(username, passwordHash, displayName, role string, groupID *string) (*model.User, error) {
	var u model.User
	err := r.db.Get(&u, `
		INSERT INTO users (username, password_hash, display_name, role, group_id)
		VALUES ($1, $2, $3, $4, $5) RETURNING *`,
		username, passwordHash, displayName, role, groupID)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepo) Update(id, displayName, role string, groupID *string, dailyTargetHours float64, inputStartDate *string) (*model.User, error) {
	var u model.User
	err := r.db.Get(&u, `
		UPDATE users SET display_name = $1, role = $2, group_id = $3, daily_target_hours = $4, input_start_date = $5, updated_at = NOW()
		WHERE id = $6 RETURNING *`,
		displayName, role, groupID, dailyTargetHours, inputStartDate, id)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepo) UpdatePassword(id, passwordHash string) error {
	_, err := r.db.Exec("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", passwordHash, id)
	return err
}

func (r *UserRepo) Delete(id string) error {
	_, err := r.db.Exec("DELETE FROM users WHERE id = $1", id)
	return err
}

func (r *UserRepo) Count() (int, error) {
	var count int
	err := r.db.Get(&count, "SELECT COUNT(*) FROM users")
	return count, err
}
