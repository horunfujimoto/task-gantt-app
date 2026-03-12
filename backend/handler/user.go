package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/model"
	"task-gantt-app/service"
)

type UserHandler struct {
	svc *service.UserService
}

func NewUserHandler(svc *service.UserService) *UserHandler {
	return &UserHandler{svc: svc}
}

func (h *UserHandler) GetAll(c echo.Context) error {
	users, err := h.svc.GetAll()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if users == nil {
		users = []model.UserWithGroup{}
	}
	return c.JSON(http.StatusOK, users)
}

type createUserRequest struct {
	Username        string  `json:"username"`
	Password        string  `json:"password"`
	DisplayName     string  `json:"display_name"`
	Role            string  `json:"role"`
	GroupID         *string `json:"group_id"`
}

func (h *UserHandler) Create(c echo.Context) error {
	var req createUserRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	if req.Role == "" {
		req.Role = "member"
	}
	user, err := h.svc.Create(req.Username, req.Password, req.DisplayName, req.Role, req.GroupID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, user)
}

type updateUserRequest struct {
	DisplayName      string  `json:"display_name"`
	Role             string  `json:"role"`
	GroupID          *string `json:"group_id"`
	DailyTargetHours float64 `json:"daily_target_hours"`
	InputStartDate   *string `json:"input_start_date"`
	Password         *string `json:"password"`
}

func (h *UserHandler) Update(c echo.Context) error {
	id := c.Param("id")
	var req updateUserRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	user, err := h.svc.Update(id, req.DisplayName, req.Role, req.GroupID, req.DailyTargetHours, req.InputStartDate)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if req.Password != nil && *req.Password != "" {
		if err := h.svc.ResetPassword(id, *req.Password); err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
	}
	return c.JSON(http.StatusOK, user)
}

func (h *UserHandler) Delete(c echo.Context) error {
	id := c.Param("id")
	if err := h.svc.Delete(id); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "deleted"})
}
