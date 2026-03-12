package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/middleware"
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type LeaveHandler struct {
	repo *repository.LeaveRecordRepo
}

func NewLeaveHandler(repo *repository.LeaveRecordRepo) *LeaveHandler {
	return &LeaveHandler{repo: repo}
}

type upsertLeaveRequest struct {
	LeaveDate string  `json:"leave_date"`
	LeaveType string  `json:"leave_type"`
	Hours     float64 `json:"hours"`
	Note      *string `json:"note"`
}

func (h *LeaveHandler) Upsert(c echo.Context) error {
	userID := middleware.GetUserID(c)
	var req upsertLeaveRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	if req.LeaveType == "" {
		req.LeaveType = "full_day"
	}
	if req.LeaveType == "full_day" {
		req.Hours = 8.0
	}
	record, err := h.repo.Upsert(userID, req.LeaveDate, req.LeaveType, req.Hours, req.Note)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, record)
}

func (h *LeaveHandler) GetByDateRange(c echo.Context) error {
	userID := middleware.GetUserID(c)
	startDate := c.QueryParam("start_date")
	endDate := c.QueryParam("end_date")
	if startDate == "" || endDate == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "start_date and end_date required"})
	}
	records, err := h.repo.GetByUserAndDateRange(userID, startDate, endDate)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if records == nil {
		records = []model.LeaveRecord{}
	}
	return c.JSON(http.StatusOK, records)
}

func (h *LeaveHandler) Delete(c echo.Context) error {
	userID := middleware.GetUserID(c)
	date := c.Param("date")
	if err := h.repo.DeleteByUserAndDate(userID, date); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "deleted"})
}
