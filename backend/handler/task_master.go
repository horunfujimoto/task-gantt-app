package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/model"
	"task-gantt-app/service"
)

type TaskMasterHandler struct {
	svc *service.TaskMasterService
}

func NewTaskMasterHandler(svc *service.TaskMasterService) *TaskMasterHandler {
	return &TaskMasterHandler{svc: svc}
}

func (h *TaskMasterHandler) GetActive(c echo.Context) error {
	tasks, err := h.svc.GetActive()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if tasks == nil {
		tasks = []model.TaskMaster{}
	}
	return c.JSON(http.StatusOK, tasks)
}

func (h *TaskMasterHandler) GetAll(c echo.Context) error {
	tasks, err := h.svc.GetAll()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if tasks == nil {
		tasks = []model.TaskMaster{}
	}
	return c.JSON(http.StatusOK, tasks)
}

type taskMasterRequest struct {
	Name             string  `json:"name"`
	Color            *string `json:"color"`
	SortOrder        int     `json:"sort_order"`
	MiddleCategoryID *string `json:"middle_category_id"`
}

func (h *TaskMasterHandler) Create(c echo.Context) error {
	var req taskMasterRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	task, err := h.svc.Create(req.Name, req.Color, req.SortOrder, req.MiddleCategoryID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, task)
}

func (h *TaskMasterHandler) Update(c echo.Context) error {
	id := c.Param("id")
	var req taskMasterRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	task, err := h.svc.Update(id, req.Name, req.Color, req.SortOrder, req.MiddleCategoryID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, task)
}

func (h *TaskMasterHandler) ToggleActive(c echo.Context) error {
	id := c.Param("id")
	task, err := h.svc.ToggleActive(id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, task)
}
