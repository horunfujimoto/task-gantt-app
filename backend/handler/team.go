package handler

import (
	"net/http"
	"strings"

	"github.com/labstack/echo/v4"
	"task-gantt-app/service"
)

type TeamHandler struct {
	teamSvc  *service.TeamService
	viewSvc  *service.ViewService
	entrySvc *service.EntryService
	authSvc  *service.AuthService
}

func NewTeamHandler(teamSvc *service.TeamService, viewSvc *service.ViewService, entrySvc *service.EntryService, authSvc *service.AuthService) *TeamHandler {
	return &TeamHandler{teamSvc: teamSvc, viewSvc: viewSvc, entrySvc: entrySvc, authSvc: authSvc}
}

func (h *TeamHandler) Dashboard(c echo.Context) error {
	period := c.QueryParam("period")
	if period == "" {
		period = "this-week"
	}
	groupID := c.QueryParam("group_id")
	data, err := h.teamSvc.Dashboard(period, groupID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}

func (h *TeamHandler) WeeklyCompare(c echo.Context) error {
	week := c.QueryParam("week")
	usersParam := c.QueryParam("users")
	if week == "" || usersParam == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "week and users parameters required"})
	}
	userIDs := strings.Split(usersParam, ",")

	type compareUser struct {
		UserID      string         `json:"user_id"`
		DisplayName string         `json:"display_name"`
		DailyTotals map[string]int `json:"daily_totals"`
		WeekTotal   int            `json:"week_total"`
	}
	var users []compareUser
	for _, uid := range userIDs {
		user, err := h.authSvc.GetUser(uid)
		if err != nil {
			continue
		}
		weekData, err := h.viewSvc.ByWeek(uid, week, user.DailyTargetHours)
		if err != nil {
			continue
		}
		dailyTotals := make(map[string]int)
		for _, day := range weekData.Days {
			dailyTotals[day.Date] = day.TotalEffort
		}
		users = append(users, compareUser{
			UserID:      uid,
			DisplayName: user.DisplayName,
			DailyTotals: dailyTotals,
			WeekTotal:   weekData.WeekTotal,
		})
	}
	if users == nil {
		users = []compareUser{}
	}
	return c.JSON(http.StatusOK, map[string]interface{}{
		"week":  week,
		"users": users,
	})
}

func (h *TeamHandler) InputStatus(c echo.Context) error {
	period := c.QueryParam("period")
	if period == "" {
		period = "this-week"
	}
	groupID := c.QueryParam("group_id")
	data, err := h.teamSvc.InputStatus(period, groupID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	if data == nil {
		data = []service.InputStatusRow{}
	}
	return c.JSON(http.StatusOK, data)
}

func (h *TeamHandler) MemberEntries(c echo.Context) error {
	memberID := c.Param("id")
	week := c.QueryParam("week")
	date := c.QueryParam("date")
	month := c.QueryParam("month")

	if date != "" {
		entries, err := h.entrySvc.GetByDate(memberID, date)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		return c.JSON(http.StatusOK, entries)
	}
	if week != "" {
		start, end := service.WeekRangePublic(week)
		entries, err := h.entrySvc.GetByDateRange(memberID, start, end)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		return c.JSON(http.StatusOK, entries)
	}
	if month != "" {
		start, end := service.MonthRangePublic(month)
		entries, err := h.entrySvc.GetByDateRange(memberID, start, end)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
		}
		return c.JSON(http.StatusOK, entries)
	}
	return c.JSON(http.StatusBadRequest, map[string]string{"error": "date, week, or month parameter required"})
}

func (h *TeamHandler) MemberTaskView(c echo.Context) error {
	memberID := c.Param("id")
	month := c.QueryParam("month")
	if month == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "month parameter required"})
	}
	data, err := h.viewSvc.ByTask(memberID, month)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, data)
}
