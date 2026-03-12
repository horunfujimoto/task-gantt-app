package service

import (
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type TaskMasterService struct {
	repo *repository.TaskMasterRepo
}

func NewTaskMasterService(repo *repository.TaskMasterRepo) *TaskMasterService {
	return &TaskMasterService{repo: repo}
}

func (s *TaskMasterService) GetActive() ([]model.TaskMaster, error) {
	return s.repo.GetActive()
}

func (s *TaskMasterService) GetAll() ([]model.TaskMaster, error) {
	return s.repo.GetAll()
}

func (s *TaskMasterService) Create(name string, color *string, sortOrder int, middleCategoryID *string) (*model.TaskMaster, error) {
	return s.repo.Create(name, color, sortOrder, middleCategoryID)
}

func (s *TaskMasterService) Update(id, name string, color *string, sortOrder int, middleCategoryID *string) (*model.TaskMaster, error) {
	return s.repo.Update(id, name, color, sortOrder, middleCategoryID)
}

func (s *TaskMasterService) ToggleActive(id string) (*model.TaskMaster, error) {
	return s.repo.ToggleActive(id)
}
