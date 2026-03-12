package service

import (
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type UserService struct {
	repo *repository.UserRepo
}

func NewUserService(repo *repository.UserRepo) *UserService {
	return &UserService{repo: repo}
}

func (s *UserService) GetAll() ([]model.UserWithGroup, error) {
	return s.repo.GetAll()
}

func (s *UserService) GetByID(id string) (*model.User, error) {
	return s.repo.GetByID(id)
}

func (s *UserService) Create(username, password, displayName, role string, groupID *string) (*model.User, error) {
	hash, err := HashPassword(password)
	if err != nil {
		return nil, err
	}
	return s.repo.Create(username, hash, displayName, role, groupID)
}

func (s *UserService) Update(id, displayName, role string, groupID *string, dailyTargetHours float64, inputStartDate *string) (*model.User, error) {
	return s.repo.Update(id, displayName, role, groupID, dailyTargetHours, inputStartDate)
}

func (s *UserService) ResetPassword(id, password string) error {
	hash, err := HashPassword(password)
	if err != nil {
		return err
	}
	return s.repo.UpdatePassword(id, hash)
}

func (s *UserService) Delete(id string) error {
	return s.repo.Delete(id)
}
