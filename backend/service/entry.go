package service

import (
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type EntryService struct {
	repo *repository.WorkEntryRepo
}

func NewEntryService(repo *repository.WorkEntryRepo) *EntryService {
	return &EntryService{repo: repo}
}

func (s *EntryService) GetByDate(userID, date string) ([]model.WorkEntryWithTask, error) {
	return s.repo.GetByUserAndDate(userID, date)
}

func (s *EntryService) GetByDateRange(userID, startDate, endDate string) ([]model.WorkEntryWithTask, error) {
	return s.repo.GetByUserAndDateRange(userID, startDate, endDate)
}

func (s *EntryService) Create(userID, taskMasterID, workDate string, effort int, memo *string, startTime *string, sortOrder int) (*model.WorkEntry, error) {
	return s.repo.Create(userID, taskMasterID, workDate, effort, memo, startTime, sortOrder)
}

func (s *EntryService) Update(id, taskMasterID string, effort int, memo *string, startTime *string, sortOrder int) (*model.WorkEntry, error) {
	return s.repo.Update(id, taskMasterID, effort, memo, startTime, sortOrder)
}

func (s *EntryService) Delete(id, userID string) error {
	entry, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}
	if entry.UserID != userID {
		return ErrForbidden
	}
	return s.repo.Delete(id)
}

var ErrForbidden = &AppError{Code: 403, Message: "forbidden"}

type AppError struct {
	Code    int
	Message string
}

func (e *AppError) Error() string {
	return e.Message
}
