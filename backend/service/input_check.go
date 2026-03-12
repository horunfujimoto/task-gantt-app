package service

import (
	"time"

	"task-gantt-app/repository"
)

type InputCheckService struct {
	entryRepo *repository.WorkEntryRepo
	ackRepo   *repository.InputAckRepo
	leaveRepo *repository.LeaveRecordRepo
}

func NewInputCheckService(entryRepo *repository.WorkEntryRepo, ackRepo *repository.InputAckRepo, leaveRepo *repository.LeaveRecordRepo) *InputCheckService {
	return &InputCheckService{entryRepo: entryRepo, ackRepo: ackRepo, leaveRepo: leaveRepo}
}

type InputCheckDay struct {
	Date         string  `json:"date"`
	TotalEffort  int     `json:"total_effort"`
	Target       float64 `json:"target"`
	Acknowledged bool    `json:"acknowledged"`
	LeaveType    string  `json:"leave_type,omitempty"`
	LeaveHours   float64 `json:"leave_hours,omitempty"`
}

func (s *InputCheckService) Check(userID string, targetHours float64, inputStartDate *string) ([]InputCheckDay, error) {
	now := time.Now()
	var weekdays []string
	d := now
	for i := 0; i < 14; i++ {
		d = d.AddDate(0, 0, -1)
		if d.Weekday() >= time.Monday && d.Weekday() <= time.Friday {
			weekdays = append(weekdays, d.Format("2006-01-02"))
		}
	}
	if len(weekdays) == 0 {
		return nil, nil
	}

	// Filter out dates before input_start_date
	if inputStartDate != nil && *inputStartDate != "" {
		startDate, err := time.Parse("2006-01-02", *inputStartDate)
		if err == nil {
			var filtered []string
			for _, date := range weekdays {
				t, _ := time.Parse("2006-01-02", date)
				if !t.Before(startDate) {
					filtered = append(filtered, date)
				}
			}
			weekdays = filtered
		}
	}

	if len(weekdays) == 0 {
		return nil, nil
	}

	startDate := weekdays[len(weekdays)-1]
	endDate := weekdays[0]
	dailyTotals, err := s.entryRepo.GetDailyTotals(userID, startDate, endDate)
	if err != nil {
		return nil, err
	}
	totalMap := make(map[string]int)
	for _, dt := range dailyTotals {
		totalMap[dt.WorkDate] = dt.TotalEffort
	}

	acks, err := s.ackRepo.GetByUserAndDates(userID, weekdays)
	if err != nil {
		return nil, err
	}
	ackMap := make(map[string]bool)
	for _, a := range acks {
		ackMap[a.WorkDate] = true
	}

	// Get leave records
	leaves, err := s.leaveRepo.GetByUserAndDates(userID, weekdays)
	if err != nil {
		return nil, err
	}
	type leaveInfo struct {
		LeaveType string
		Hours     float64
	}
	leaveMap := make(map[string]leaveInfo)
	for _, l := range leaves {
		leaveMap[l.LeaveDate] = leaveInfo{LeaveType: l.LeaveType, Hours: l.Hours}
	}

	targetEffort := int(targetHours * 2) // 30min units
	var result []InputCheckDay
	for _, date := range weekdays {
		// Full-day leave: skip entirely
		if leave, ok := leaveMap[date]; ok && leave.LeaveType == "full_day" {
			continue
		}

		// Hourly leave: reduce target
		dayTarget := targetEffort
		var leaveType string
		var leaveHours float64
		if leave, ok := leaveMap[date]; ok && leave.LeaveType == "hourly" {
			reduction := int(leave.Hours * 2)
			dayTarget -= reduction
			if dayTarget < 0 {
				dayTarget = 0
			}
			leaveType = leave.LeaveType
			leaveHours = leave.Hours
		}

		total := totalMap[date]
		if total < dayTarget {
			result = append(result, InputCheckDay{
				Date:         date,
				TotalEffort:  total,
				Target:       float64(dayTarget) / 2.0,
				Acknowledged: ackMap[date],
				LeaveType:    leaveType,
				LeaveHours:   leaveHours,
			})
		}
	}
	return result, nil
}

func (s *InputCheckService) Acknowledge(userID, date string) error {
	return s.ackRepo.Create(userID, date)
}
