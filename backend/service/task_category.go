package service

import (
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type TaskCategoryService struct {
	repo *repository.TaskCategoryRepo
}

func NewTaskCategoryService(repo *repository.TaskCategoryRepo) *TaskCategoryService {
	return &TaskCategoryService{repo: repo}
}

// 大項目
func (s *TaskCategoryService) GetAllMajor() ([]model.TaskMajorCategory, error) {
	return s.repo.GetAllMajor()
}

func (s *TaskCategoryService) CreateMajor(name string, sortOrder int) (*model.TaskMajorCategory, error) {
	return s.repo.CreateMajor(name, sortOrder)
}

func (s *TaskCategoryService) UpdateMajor(id, name string, sortOrder int) (*model.TaskMajorCategory, error) {
	return s.repo.UpdateMajor(id, name, sortOrder)
}

func (s *TaskCategoryService) ToggleMajorActive(id string) (*model.TaskMajorCategory, error) {
	return s.repo.ToggleMajorActive(id)
}

func (s *TaskCategoryService) DeleteMajor(id string) error {
	return s.repo.DeleteMajor(id)
}

// 中項目
func (s *TaskCategoryService) GetAllMiddle() ([]model.TaskMiddleCategoryWithMajor, error) {
	return s.repo.GetAllMiddle()
}

func (s *TaskCategoryService) CreateMiddle(majorCategoryID, name string, sortOrder int) (*model.TaskMiddleCategory, error) {
	return s.repo.CreateMiddle(majorCategoryID, name, sortOrder)
}

func (s *TaskCategoryService) UpdateMiddle(id, majorCategoryID, name string, sortOrder int) (*model.TaskMiddleCategory, error) {
	return s.repo.UpdateMiddle(id, majorCategoryID, name, sortOrder)
}

func (s *TaskCategoryService) ToggleMiddleActive(id string) (*model.TaskMiddleCategory, error) {
	return s.repo.ToggleMiddleActive(id)
}

func (s *TaskCategoryService) DeleteMiddle(id string) error {
	return s.repo.DeleteMiddle(id)
}

// ツリー
func (s *TaskCategoryService) GetCategoryTree() ([]model.TaskCategoryTree, error) {
	return s.repo.GetCategoryTree()
}
