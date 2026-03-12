package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type GroupHandler struct {
	repo *repository.GroupRepo
}

func NewGroupHandler(repo *repository.GroupRepo) *GroupHandler {
	return &GroupHandler{repo: repo}
}

func (h *GroupHandler) GetAll(c echo.Context) error {
	groups, err := h.repo.GetAll()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if groups == nil {
		groups = []model.Group{}
	}
	return c.JSON(http.StatusOK, groups)
}

type groupRequest struct {
	Name string `json:"name"`
}

func (h *GroupHandler) Create(c echo.Context) error {
	var req groupRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	group, err := h.repo.Create(req.Name)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, group)
}

func (h *GroupHandler) Update(c echo.Context) error {
	id := c.Param("id")
	var req groupRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	group, err := h.repo.Update(id, req.Name)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, group)
}

func (h *GroupHandler) Delete(c echo.Context) error {
	id := c.Param("id")
	if err := h.repo.Delete(id); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "deleted"})
}
