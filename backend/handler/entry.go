package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/middleware"
	"task-gantt-app/model"
	"task-gantt-app/service"
)

type EntryHandler struct {
	svc     *service.EntryService
	viewSvc *service.ViewService
}

func NewEntryHandler(svc *service.EntryService, viewSvc *service.ViewService) *EntryHandler {
	return &EntryHandler{svc: svc, viewSvc: viewSvc}
}

func (h *EntryHandler) Get(c echo.Context) error {
	userID := middleware.GetUserID(c)
	date := c.QueryParam("date")
	week := c.QueryParam("week")
	month := c.QueryParam("month")

	if date != "" {
		entries, err := h.svc.GetByDate(userID, date)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		if entries == nil {
			entries = []model.WorkEntryWithTask{}
		}
		return c.JSON(http.StatusOK, entries)
	}

	if week != "" {
		startDate, endDate := service.WeekRangePublic(week)
		entries, err := h.svc.GetByDateRange(userID, startDate, endDate)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		if entries == nil {
			entries = []model.WorkEntryWithTask{}
		}
		return c.JSON(http.StatusOK, entries)
	}

	if month != "" {
		startDate, endDate := service.MonthRangePublic(month)
		entries, err := h.svc.GetByDateRange(userID, startDate, endDate)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		if entries == nil {
			entries = []model.WorkEntryWithTask{}
		}
		return c.JSON(http.StatusOK, entries)
	}

	return c.JSON(http.StatusBadRequest, map[string]string{"error": "date, week, or month parameter required"})
}

type entryRequest struct {
	TaskMasterID string  `json:"task_master_id"`
	WorkDate     string  `json:"work_date"`
	Effort       int     `json:"effort"`
	Memo         *string `json:"memo"`
	StartTime    *string `json:"start_time"`
	SortOrder    int     `json:"sort_order"`
}

func (h *EntryHandler) Create(c echo.Context) error {
	userID := middleware.GetUserID(c)
	var req entryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	entry, err := h.svc.Create(userID, req.TaskMasterID, req.WorkDate, req.Effort, req.Memo, req.StartTime, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, entry)
}

func (h *EntryHandler) Update(c echo.Context) error {
	id := c.Param("id")
	var req entryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	entry, err := h.svc.Update(id, req.TaskMasterID, req.Effort, req.Memo, req.StartTime, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, entry)
}

func (h *EntryHandler) Delete(c echo.Context) error {
	id := c.Param("id")
	userID := middleware.GetUserID(c)
	if err := h.svc.Delete(id, userID); err != nil {
		if appErr, ok := err.(*service.AppError); ok {
			return c.JSON(appErr.Code, map[string]string{"error": appErr.Message})
		}
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "deleted"})
}
