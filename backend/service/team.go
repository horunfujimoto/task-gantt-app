package service

import (
	"time"

	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type TeamService struct {
	userRepo  *repository.UserRepo
	entryRepo *repository.WorkEntryRepo
	ackRepo   *repository.InputAckRepo
	leaveRepo *repository.LeaveRecordRepo
}

func NewTeamService(userRepo *repository.UserRepo, entryRepo *repository.WorkEntryRepo, ackRepo *repository.InputAckRepo, leaveRepo *repository.LeaveRecordRepo) *TeamService {
	return &TeamService{userRepo: userRepo, entryRepo: entryRepo, ackRepo: ackRepo, leaveRepo: leaveRepo}
}

type TeamDashboardRow struct {
	User        model.UserWithGroup `json:"user"`
	DailyTotals map[string]int      `json:"daily_totals"`
	WeekTotal   int                 `json:"week_total"`
}

type TeamDashboardData struct {
	Rows      []TeamDashboardRow `json:"rows"`
	StartDate string             `json:"start_date"`
	EndDate   string             `json:"end_date"`
	Alerts    []InputAlert       `json:"alerts"`
}

type InputAlert struct {
	UserName string `json:"user_name"`
	Date     string `json:"date"`
	Effort   int    `json:"effort"`
	Type     string `json:"type"` // "missing" or "insufficient"
}

func (s *TeamService) Dashboard(period, groupID string) (*TeamDashboardData, error) {
	startDate, endDate := parsePeriod(period)

	var users []model.UserWithGroup
	var err error
	if groupID != "" {
		users, err = s.userRepo.GetByGroupID(groupID)
	} else {
		users, err = s.userRepo.GetAll()
	}
	if err != nil {
		return nil, err
	}

	var userIDs []string
	for _, u := range users {
		userIDs = append(userIDs, u.ID)
	}
	if len(userIDs) == 0 {
		return &TeamDashboardData{Rows: []TeamDashboardRow{}, StartDate: startDate, EndDate: endDate}, nil
	}

	dailyTotals, err := s.entryRepo.GetDailyTotalsForUsers(userIDs, startDate, endDate)
	if err != nil {
		return nil, err
	}

	userTotals := make(map[string]map[string]int)
	for _, dt := range dailyTotals {
		if userTotals[dt.UserID] == nil {
			userTotals[dt.UserID] = make(map[string]int)
		}
		userTotals[dt.UserID][dt.WorkDate] = dt.TotalEffort
	}

	// Build per-user leave maps
	userLeaveMap := make(map[string]map[string]model.LeaveRecord)
	for _, u := range users {
		leaves, err := s.leaveRepo.GetByUserAndDateRange(u.ID, startDate, endDate)
		if err != nil {
			return nil, err
		}
		lm := make(map[string]model.LeaveRecord)
		for _, l := range leaves {
			lm[l.LeaveDate] = l
		}
		userLeaveMap[u.ID] = lm
	}

	var rows []TeamDashboardRow
	var alerts []InputAlert
	for _, u := range users {
		totals := userTotals[u.ID]
		if totals == nil {
			totals = make(map[string]int)
		}
		weekTotal := 0
		for _, v := range totals {
			weekTotal += v
		}

		start, _ := time.Parse("2006-01-02", startDate)
		end, _ := time.Parse("2006-01-02", endDate)
		now := time.Now()
		for d := start; !d.After(end) && !d.After(now); d = d.AddDate(0, 0, 1) {
			if d.Weekday() < time.Monday || d.Weekday() > time.Friday {
				continue
			}
			dateStr := d.Format("2006-01-02")

			// Skip dates before input_start_date
			if u.InputStartDate != nil && *u.InputStartDate != "" {
				isd, err := time.Parse("2006-01-02", *u.InputStartDate)
				if err == nil && d.Before(isd) {
					continue
				}
			}

			// Skip full-day leave
			if leave, ok := userLeaveMap[u.ID][dateStr]; ok && leave.LeaveType == "full_day" {
				continue
			}

			target := int(u.DailyTargetHours * 2)
			// Reduce target for hourly leave
			if leave, ok := userLeaveMap[u.ID][dateStr]; ok && leave.LeaveType == "hourly" {
				target -= int(leave.Hours * 2)
				if target < 0 {
					target = 0
				}
			}

			effort := totals[dateStr]
			if effort == 0 {
				alerts = append(alerts, InputAlert{
					UserName: u.DisplayName, Date: dateStr, Effort: 0, Type: "missing",
				})
			} else if effort < target {
				alerts = append(alerts, InputAlert{
					UserName: u.DisplayName, Date: dateStr, Effort: effort, Type: "insufficient",
				})
			}
		}

		rows = append(rows, TeamDashboardRow{User: u, DailyTotals: totals, WeekTotal: weekTotal})
	}

	if rows == nil {
		rows = []TeamDashboardRow{}
	}
	if alerts == nil {
		alerts = []InputAlert{}
	}
	return &TeamDashboardData{
		Rows: rows, StartDate: startDate, EndDate: endDate, Alerts: alerts,
	}, nil
}

type InputStatusRow struct {
	User   model.UserWithGroup `json:"user"`
	Date   string              `json:"date"`
	Effort int                 `json:"effort"`
	Status string              `json:"status"` // missing, insufficient, acknowledged
}

func (s *TeamService) InputStatus(period, groupID string) ([]InputStatusRow, error) {
	startDate, endDate := parsePeriod(period)

	var users []model.UserWithGroup
	var err error
	if groupID != "" {
		users, err = s.userRepo.GetByGroupID(groupID)
	} else {
		users, err = s.userRepo.GetAll()
	}
	if err != nil {
		return nil, err
	}

	var userIDs []string
	for _, u := range users {
		userIDs = append(userIDs, u.ID)
	}
	if len(userIDs) == 0 {
		return nil, nil
	}

	dailyTotals, err := s.entryRepo.GetDailyTotalsForUsers(userIDs, startDate, endDate)
	if err != nil {
		return nil, err
	}
	acks, err := s.ackRepo.GetByUsersAndDateRange(userIDs, startDate, endDate)
	if err != nil {
		return nil, err
	}

	userTotals := make(map[string]map[string]int)
	for _, dt := range dailyTotals {
		if userTotals[dt.UserID] == nil {
			userTotals[dt.UserID] = make(map[string]int)
		}
		userTotals[dt.UserID][dt.WorkDate] = dt.TotalEffort
	}

	ackSet := make(map[string]bool)
	for _, a := range acks {
		ackSet[a.UserID+":"+a.WorkDate] = true
	}

	// Build per-user leave maps
	userLeaveMap := make(map[string]map[string]model.LeaveRecord)
	for _, u := range users {
		leaves, err := s.leaveRepo.GetByUserAndDateRange(u.ID, startDate, endDate)
		if err != nil {
			return nil, err
		}
		lm := make(map[string]model.LeaveRecord)
		for _, l := range leaves {
			lm[l.LeaveDate] = l
		}
		userLeaveMap[u.ID] = lm
	}

	var result []InputStatusRow
	start, _ := time.Parse("2006-01-02", startDate)
	end, _ := time.Parse("2006-01-02", endDate)
	now := time.Now()
	for _, u := range users {
		for d := start; !d.After(end) && !d.After(now); d = d.AddDate(0, 0, 1) {
			if d.Weekday() < time.Monday || d.Weekday() > time.Friday {
				continue
			}
			dateStr := d.Format("2006-01-02")

			// Skip dates before input_start_date
			if u.InputStartDate != nil && *u.InputStartDate != "" {
				isd, err := time.Parse("2006-01-02", *u.InputStartDate)
				if err == nil && d.Before(isd) {
					continue
				}
			}

			// Skip full-day leave
			if leave, ok := userLeaveMap[u.ID][dateStr]; ok && leave.LeaveType == "full_day" {
				continue
			}

			target := int(u.DailyTargetHours * 2)
			// Reduce target for hourly leave
			if leave, ok := userLeaveMap[u.ID][dateStr]; ok && leave.LeaveType == "hourly" {
				target -= int(leave.Hours * 2)
				if target < 0 {
					target = 0
				}
			}

			totals := userTotals[u.ID]
			effort := 0
			if totals != nil {
				effort = totals[dateStr]
			}
			if effort >= target {
				continue
			}
			status := "missing"
			if effort > 0 {
				status = "insufficient"
			}
			if ackSet[u.ID+":"+dateStr] {
				status = "acknowledged"
			}
			result = append(result, InputStatusRow{
				User: u, Date: dateStr, Effort: effort, Status: status,
			})
		}
	}
	return result, nil
}

func parsePeriod(period string) (string, string) {
	now := time.Now()
	switch period {
	case "last-week":
		monday := now.AddDate(0, 0, -int(now.Weekday())-6)
		if now.Weekday() == time.Sunday {
			monday = now.AddDate(0, 0, -13)
		}
		return monday.Format("2006-01-02"), monday.AddDate(0, 0, 4).Format("2006-01-02")
	case "this-month":
		start := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.Local)
		end := start.AddDate(0, 1, -1)
		return start.Format("2006-01-02"), end.Format("2006-01-02")
	default: // this-week
		offset := int(now.Weekday()) - 1
		if now.Weekday() == time.Sunday {
			offset = 6
		}
		monday := now.AddDate(0, 0, -offset)
		return monday.Format("2006-01-02"), monday.AddDate(0, 0, 4).Format("2006-01-02")
	}
}
