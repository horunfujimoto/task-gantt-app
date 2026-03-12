package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/middleware"
	"task-gantt-app/service"
)

type InputCheckHandler struct {
	svc     *service.InputCheckService
	authSvc *service.AuthService
}

func NewInputCheckHandler(svc *service.InputCheckService, authSvc *service.AuthService) *InputCheckHandler {
	return &InputCheckHandler{svc: svc, authSvc: authSvc}
}

func (h *InputCheckHandler) Check(c echo.Context) error {
	userID := middleware.GetUserID(c)
	user, err := h.authSvc.GetUser(userID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	days, err := h.svc.Check(userID, user.DailyTargetHours, user.InputStartDate)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if days == nil {
		days = []service.InputCheckDay{}
	}
	return c.JSON(http.StatusOK, days)
}

func (h *InputCheckHandler) Acknowledge(c echo.Context) error {
	userID := middleware.GetUserID(c)
	date := c.Param("date")
	if err := h.svc.Acknowledge(userID, date); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "acknowledged"})
}
