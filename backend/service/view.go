package service

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
	"time"

	"task-gantt-app/model"
	"task-gantt-app/repository"
)

type ViewService struct {
	entryRepo     *repository.WorkEntryRepo
	taskMasterRepo *repository.TaskMasterRepo
}

func NewViewService(entryRepo *repository.WorkEntryRepo, taskMasterRepo *repository.TaskMasterRepo) *ViewService {
	return &ViewService{entryRepo: entryRepo, taskMasterRepo: taskMasterRepo}
}

type TaskViewData struct {
	Month       string         `json:"month"`
	Tasks       []TaskViewRow  `json:"tasks"`
	DailyTotals map[string]int `json:"daily_totals"`
}

type TaskViewRow struct {
	TaskMaster   model.TaskMaster `json:"task_master"`
	TotalEffort  int              `json:"total_effort"`
	DailyEfforts map[string]int   `json:"daily_efforts"`
}

func (s *ViewService) ByTask(userID, month string) (*TaskViewData, error) {
	startDate, endDate := monthRange(month)
	dailyByTask, err := s.entryRepo.GetDailyEffortByTask(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	dailyTotals, err := s.entryRepo.GetDailyTotals(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}

	taskMap := make(map[string]*TaskViewRow)
	for _, d := range dailyByTask {
		row, ok := taskMap[d.TaskMasterID]
		if !ok {
			row = &TaskViewRow{
				TaskMaster: model.TaskMaster{
					ID:    d.TaskMasterID,
					Name:  d.TaskMasterName,
					Color: d.TaskMasterColor,
				},
				DailyEfforts: make(map[string]int),
			}
			taskMap[d.TaskMasterID] = row
		}
		row.DailyEfforts[d.WorkDate] = d.TotalEffort
		row.TotalEffort += d.TotalEffort
	}

	var tasks []TaskViewRow
	for _, row := range taskMap {
		tasks = append(tasks, *row)
	}
	sort.Slice(tasks, func(i, j int) bool {
		return tasks[i].TaskMaster.Name < tasks[j].TaskMaster.Name
	})

	totals := make(map[string]int)
	for _, dt := range dailyTotals {
		totals[dt.WorkDate] = dt.TotalEffort
	}

	if tasks == nil {
		tasks = []TaskViewRow{}
	}
	return &TaskViewData{Month: month, Tasks: tasks, DailyTotals: totals}, nil
}

type DateViewData struct {
	Date        string                    `json:"date"`
	TotalEffort int                       `json:"total_effort"`
	Entries     []model.WorkEntryWithTask `json:"entries"`
}

func (s *ViewService) ByDate(userID, date string) (*DateViewData, error) {
	entries, err := s.entryRepo.GetByUserAndDate(userID, date)
	if err != nil {
		return nil, err
	}
	if entries == nil {
		entries = []model.WorkEntryWithTask{}
	}
	total := 0
	for _, e := range entries {
		total += e.Effort
	}
	return &DateViewData{Date: date, TotalEffort: total, Entries: entries}, nil
}

type WeekViewData struct {
	Week        string        `json:"week"`
	StartDate   string        `json:"start_date"`
	EndDate     string        `json:"end_date"`
	Days        []WeekDay     `json:"days"`
	TaskSummary []TaskSummary `json:"task_summary"`
	WeekTotal   int           `json:"week_total"`
	WeekTarget  int           `json:"week_target"`
}

type WeekDay struct {
	Date        string                    `json:"date"`
	Weekday     string                    `json:"weekday"`
	TotalEffort int                       `json:"total_effort"`
	Entries     []model.WorkEntryWithTask `json:"entries"`
}

type TaskSummary struct {
	TaskMaster   model.TaskMaster `json:"task_master"`
	TotalEffort  int              `json:"total_effort"`
	DailyEfforts map[string]int   `json:"daily_efforts"`
	Percentage   float64          `json:"percentage"`
}

func (s *ViewService) ByWeek(userID, week string, targetHours float64) (*WeekViewData, error) {
	startDate, endDate := weekRange(week)
	entries, err := s.entryRepo.GetByUserAndDateRange(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	dailyByTask, err := s.entryRepo.GetDailyEffortByTask(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}

	weekdays := []string{"月", "火", "水", "木", "金", "土", "日"}
	dayMap := make(map[string]*WeekDay)
	dates := weekDates(startDate)
	for i, d := range dates {
		wd := weekdays[i]
		dayMap[d] = &WeekDay{Date: d, Weekday: wd, Entries: []model.WorkEntryWithTask{}}
	}

	weekTotal := 0
	for _, e := range entries {
		if day, ok := dayMap[e.WorkDate]; ok {
			day.Entries = append(day.Entries, e)
			day.TotalEffort += e.Effort
			weekTotal += e.Effort
		}
	}

	var days []WeekDay
	for _, d := range dates {
		days = append(days, *dayMap[d])
	}

	taskMap := make(map[string]*TaskSummary)
	for _, d := range dailyByTask {
		ts, ok := taskMap[d.TaskMasterID]
		if !ok {
			ts = &TaskSummary{
				TaskMaster: model.TaskMaster{
					ID:    d.TaskMasterID,
					Name:  d.TaskMasterName,
					Color: d.TaskMasterColor,
				},
				DailyEfforts: make(map[string]int),
			}
			taskMap[d.TaskMasterID] = ts
		}
		ts.DailyEfforts[d.WorkDate] = d.TotalEffort
		ts.TotalEffort += d.TotalEffort
	}

	var taskSummary []TaskSummary
	for _, ts := range taskMap {
		if weekTotal > 0 {
			ts.Percentage = float64(ts.TotalEffort) / float64(weekTotal) * 100
		}
		taskSummary = append(taskSummary, *ts)
	}
	sort.Slice(taskSummary, func(i, j int) bool {
		return taskSummary[i].TotalEffort > taskSummary[j].TotalEffort
	})

	if days == nil {
		days = []WeekDay{}
	}
	if taskSummary == nil {
		taskSummary = []TaskSummary{}
	}
	weekTarget := int(targetHours * 2 * 5) // 5 weekdays, 30min units

	return &WeekViewData{
		Week:        week,
		StartDate:   startDate,
		EndDate:     endDate,
		Days:        days,
		TaskSummary: taskSummary,
		WeekTotal:   weekTotal,
		WeekTarget:  weekTarget,
	}, nil
}

type MonthViewData struct {
	Month       string        `json:"month"`
	Days        []MonthDay    `json:"days"`
	TaskSummary []TaskSummary `json:"task_summary"`
	MonthTotal  int           `json:"month_total"`
	MonthTarget int           `json:"month_target"`
}

type MonthDay struct {
	Date        string   `json:"date"`
	Weekday     string   `json:"weekday"`
	TotalEffort int      `json:"total_effort"`
	TopTasks    []string `json:"top_tasks"`
}

func (s *ViewService) ByMonth(userID, month string, targetHours float64) (*MonthViewData, error) {
	startDate, endDate := monthRange(month)
	dailyTotals, err := s.entryRepo.GetDailyTotals(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	dailyByTask, err := s.entryRepo.GetDailyEffortByTask(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}

	weekdayNames := []string{"日", "月", "火", "水", "木", "金", "土"}
	totalMap := make(map[string]int)
	for _, dt := range dailyTotals {
		totalMap[dt.WorkDate] = dt.TotalEffort
	}

	// Top tasks per day
	dayTaskMap := make(map[string]map[string]int)
	dayTaskNames := make(map[string]map[string]string)
	for _, d := range dailyByTask {
		if dayTaskMap[d.WorkDate] == nil {
			dayTaskMap[d.WorkDate] = make(map[string]int)
			dayTaskNames[d.WorkDate] = make(map[string]string)
		}
		dayTaskMap[d.WorkDate][d.TaskMasterID] = d.TotalEffort
		dayTaskNames[d.WorkDate][d.TaskMasterID] = d.TaskMasterName
	}

	start, _ := time.Parse("2006-01-02", startDate)
	end, _ := time.Parse("2006-01-02", endDate)
	var days []MonthDay
	weekdayCount := 0
	for d := start; !d.After(end); d = d.AddDate(0, 0, 1) {
		dateStr := d.Format("2006-01-02")
		wd := d.Weekday()
		if wd >= time.Monday && wd <= time.Friday {
			weekdayCount++
		}
		topTasks := []string{}
		if tasks, ok := dayTaskMap[dateStr]; ok {
			type kv struct {
				name   string
				effort int
			}
			var sorted []kv
			for tid, eff := range tasks {
				sorted = append(sorted, kv{dayTaskNames[dateStr][tid], eff})
			}
			sort.Slice(sorted, func(i, j int) bool { return sorted[i].effort > sorted[j].effort })
			for i, s := range sorted {
				if i >= 3 {
					break
				}
				topTasks = append(topTasks, s.name)
			}
		}
		days = append(days, MonthDay{
			Date:        dateStr,
			Weekday:     weekdayNames[wd],
			TotalEffort: totalMap[dateStr],
			TopTasks:    topTasks,
		})
	}

	// Task summary
	monthTotal := 0
	taskMap := make(map[string]*TaskSummary)
	for _, d := range dailyByTask {
		ts, ok := taskMap[d.TaskMasterID]
		if !ok {
			ts = &TaskSummary{
				TaskMaster: model.TaskMaster{
					ID:    d.TaskMasterID,
					Name:  d.TaskMasterName,
					Color: d.TaskMasterColor,
				},
				DailyEfforts: make(map[string]int),
			}
			taskMap[d.TaskMasterID] = ts
		}
		ts.DailyEfforts[d.WorkDate] = d.TotalEffort
		ts.TotalEffort += d.TotalEffort
		monthTotal += d.TotalEffort
	}

	var taskSummary []TaskSummary
	for _, ts := range taskMap {
		if monthTotal > 0 {
			ts.Percentage = float64(ts.TotalEffort) / float64(monthTotal) * 100
		}
		taskSummary = append(taskSummary, *ts)
	}
	sort.Slice(taskSummary, func(i, j int) bool {
		return taskSummary[i].TotalEffort > taskSummary[j].TotalEffort
	})

	if days == nil {
		days = []MonthDay{}
	}
	if taskSummary == nil {
		taskSummary = []TaskSummary{}
	}
	monthTarget := int(targetHours * 2 * float64(weekdayCount))

	return &MonthViewData{
		Month:       month,
		Days:        days,
		TaskSummary: taskSummary,
		MonthTotal:  monthTotal,
		MonthTarget: monthTarget,
	}, nil
}

// Helper functions

func monthRange(month string) (string, string) {
	t, _ := time.Parse("2006-01", month)
	start := t.Format("2006-01-02")
	end := t.AddDate(0, 1, -1).Format("2006-01-02")
	return start, end
}

func weekRange(week string) (string, string) {
	// Parse ISO week like "2025-W49"
	parts := strings.Split(week, "-W")
	if len(parts) != 2 {
		return "", ""
	}
	year, _ := strconv.Atoi(parts[0])
	weekNum, _ := strconv.Atoi(parts[1])
	monday := isoWeekStart(year, weekNum)
	friday := monday.AddDate(0, 0, 4)
	return monday.Format("2006-01-02"), friday.Format("2006-01-02")
}

func weekDates(startDate string) []string {
	t, _ := time.Parse("2006-01-02", startDate)
	var dates []string
	for i := 0; i < 7; i++ {
		dates = append(dates, t.AddDate(0, 0, i).Format("2006-01-02"))
	}
	return dates
}

func isoWeekStart(year, week int) time.Time {
	jan4 := time.Date(year, 1, 4, 0, 0, 0, 0, time.UTC)
	_, w := jan4.ISOWeek()
	dayOffset := (week - w) * 7
	monday := jan4.AddDate(0, 0, dayOffset)
	for monday.Weekday() != time.Monday {
		monday = monday.AddDate(0, 0, -1)
	}
	return monday
}

func CurrentWeek() string {
	y, w := time.Now().ISOWeek()
	return fmt.Sprintf("%d-W%02d", y, w)
}

func WeekRangePublic(week string) (string, string) {
	return weekRange(week)
}

func MonthRangePublic(month string) (string, string) {
	return monthRange(month)
}
