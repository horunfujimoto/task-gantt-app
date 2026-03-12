package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/middleware"
	"task-gantt-app/service"
)

type ViewHandler struct {
	viewSvc *service.ViewService
	authSvc *service.AuthService
}

func NewViewHandler(viewSvc *service.ViewService, authSvc *service.AuthService) *ViewHandler {
	return &ViewHandler{viewSvc: viewSvc, authSvc: authSvc}
}

func (h *ViewHandler) ByTask(c echo.Context) error {
	userID := middleware.GetUserID(c)
	month := c.QueryParam("month")
	if month == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "month parameter required"})
	}
	data, err := h.viewSvc.ByTask(userID, month)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}

func (h *ViewHandler) ByDate(c echo.Context) error {
	userID := middleware.GetUserID(c)
	date := c.QueryParam("date")
	if date == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "date parameter required"})
	}
	data, err := h.viewSvc.ByDate(userID, date)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}

func (h *ViewHandler) ByWeek(c echo.Context) error {
	userID := middleware.GetUserID(c)
	week := c.QueryParam("week")
	if week == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "week parameter required"})
	}
	user, err := h.authSvc.GetUser(userID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	data, err := h.viewSvc.ByWeek(userID, week, user.DailyTargetHours)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}

func (h *ViewHandler) ByMonth(c echo.Context) error {
	userID := middleware.GetUserID(c)
	month := c.QueryParam("month")
	if month == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "month parameter required"})
	}
	user, err := h.authSvc.GetUser(userID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	data, err := h.viewSvc.ByMonth(userID, month, user.DailyTargetHours)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}
