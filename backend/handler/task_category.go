package handler

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"task-gantt-app/service"
)

type TaskCategoryHandler struct {
	svc *service.TaskCategoryService
}

func NewTaskCategoryHandler(svc *service.TaskCategoryService) *TaskCategoryHandler {
	return &TaskCategoryHandler{svc: svc}
}

// ===== 大項目 =====

func (h *TaskCategoryHandler) GetAllMajor(c echo.Context) error {
	cats, err := h.svc.GetAllMajor()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cats)
}

type majorCategoryRequest struct {
	Name      string `json:"name"`
	SortOrder int    `json:"sort_order"`
}

func (h *TaskCategoryHandler) CreateMajor(c echo.Context) error {
	var req majorCategoryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	cat, err := h.svc.CreateMajor(req.Name, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, cat)
}

func (h *TaskCategoryHandler) UpdateMajor(c echo.Context) error {
	id := c.Param("id")
	var req majorCategoryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	cat, err := h.svc.UpdateMajor(id, req.Name, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cat)
}

func (h *TaskCategoryHandler) ToggleMajorActive(c echo.Context) error {
	id := c.Param("id")
	cat, err := h.svc.ToggleMajorActive(id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cat)
}

func (h *TaskCategoryHandler) DeleteMajor(c echo.Context) error {
	id := c.Param("id")
	if err := h.svc.DeleteMajor(id); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.NoContent(http.StatusNoContent)
}

// ===== 中項目 =====

func (h *TaskCategoryHandler) GetAllMiddle(c echo.Context) error {
	cats, err := h.svc.GetAllMiddle()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cats)
}

type middleCategoryRequest struct {
	MajorCategoryID string `json:"major_category_id"`
	Name            string `json:"name"`
	SortOrder       int    `json:"sort_order"`
}

func (h *TaskCategoryHandler) CreateMiddle(c echo.Context) error {
	var req middleCategoryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	cat, err := h.svc.CreateMiddle(req.MajorCategoryID, req.Name, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusCreated, cat)
}

func (h *TaskCategoryHandler) UpdateMiddle(c echo.Context) error {
	id := c.Param("id")
	var req middleCategoryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid request"})
	}
	cat, err := h.svc.UpdateMiddle(id, req.MajorCategoryID, req.Name, req.SortOrder)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cat)
}

func (h *TaskCategoryHandler) ToggleMiddleActive(c echo.Context) error {
	id := c.Param("id")
	cat, err := h.svc.ToggleMiddleActive(id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, cat)
}

func (h *TaskCategoryHandler) DeleteMiddle(c echo.Context) error {
	id := c.Param("id")
	if err := h.svc.DeleteMiddle(id); err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.NoContent(http.StatusNoContent)
}

// ===== ツリー（ユーザー向け） =====

func (h *TaskCategoryHandler) GetCategoryTree(c echo.Context) error {
	tree, err := h.svc.GetCategoryTree()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, tree)
}
