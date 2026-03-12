package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/labstack/echo/v4"
	echoMw "github.com/labstack/echo/v4/middleware"

	"task-gantt-app/config"
	"task-gantt-app/db"
	"task-gantt-app/handler"
	"task-gantt-app/middleware"
	"task-gantt-app/repository"
	"task-gantt-app/service"
)

func main() {
	cfg := config.Load()

	database, err := db.Connect(cfg)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer database.Close()

	if err := db.RunMigrations(database); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}

	// Repositories
	groupRepo := repository.NewGroupRepo(database)
	userRepo := repository.NewUserRepo(database)
	taskMasterRepo := repository.NewTaskMasterRepo(database)
	taskCategoryRepo := repository.NewTaskCategoryRepo(database)
	workEntryRepo := repository.NewWorkEntryRepo(database)
	inputAckRepo := repository.NewInputAckRepo(database)
	leaveRecordRepo := repository.NewLeaveRecordRepo(database)

	// Services
	authSvc := service.NewAuthService(userRepo, cfg.JWTSecret)
	taskMasterSvc := service.NewTaskMasterService(taskMasterRepo)
	taskCategorySvc := service.NewTaskCategoryService(taskCategoryRepo)
	entrySvc := service.NewEntryService(workEntryRepo)
	viewSvc := service.NewViewService(workEntryRepo, taskMasterRepo)
	inputCheckSvc := service.NewInputCheckService(workEntryRepo, inputAckRepo, leaveRecordRepo)
	teamSvc := service.NewTeamService(userRepo, workEntryRepo, inputAckRepo, leaveRecordRepo)
	userSvc := service.NewUserService(userRepo)

	// Handlers
	authHandler := handler.NewAuthHandler(authSvc)
	taskMasterHandler := handler.NewTaskMasterHandler(taskMasterSvc)
	taskCategoryHandler := handler.NewTaskCategoryHandler(taskCategorySvc)
	entryHandler := handler.NewEntryHandler(entrySvc, viewSvc)
	viewHandler := handler.NewViewHandler(viewSvc, authSvc)
	inputCheckHandler := handler.NewInputCheckHandler(inputCheckSvc, authSvc)
	teamHandler := handler.NewTeamHandler(teamSvc, viewSvc, entrySvc, authSvc)
	userHandler := handler.NewUserHandler(userSvc)
	groupHandler := handler.NewGroupHandler(groupRepo)
	leaveHandler := handler.NewLeaveHandler(leaveRecordRepo)

	// Seed admin user if no users exist
	seedAdmin(userRepo)

	// Echo setup
	e := echo.New()
	e.Use(echoMw.Logger())
	e.Use(echoMw.Recover())
	e.Use(echoMw.CORSWithConfig(echoMw.CORSConfig{
		AllowOrigins: []string{"http://localhost:5173", "http://localhost:3000"},
		AllowMethods: []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
	}))

	// Public routes
	api := e.Group("/api")
	api.POST("/auth/login", authHandler.Login)

	// Authenticated routes
	auth := api.Group("", middleware.JWTAuth(cfg.JWTSecret))
	auth.POST("/auth/logout", authHandler.Logout)
	auth.GET("/auth/me", authHandler.Me)

	// Task masters (active list for all users)
	auth.GET("/task-masters", taskMasterHandler.GetActive)

	// カテゴリツリー（ユーザー向け：大項目>中項目>項目名の階層）
	auth.GET("/task-categories/tree", taskCategoryHandler.GetCategoryTree)

	// Work entries
	auth.GET("/entries", entryHandler.Get)
	auth.POST("/entries", entryHandler.Create)
	auth.PUT("/entries/:id", entryHandler.Update)
	auth.DELETE("/entries/:id", entryHandler.Delete)

	// Views
	auth.GET("/views/by-task", viewHandler.ByTask)
	auth.GET("/views/by-date", viewHandler.ByDate)
	auth.GET("/views/by-week", viewHandler.ByWeek)
	auth.GET("/views/by-month", viewHandler.ByMonth)

	// Input check
	auth.GET("/input-check", inputCheckHandler.Check)
	auth.POST("/input-check/:date/acknowledge", inputCheckHandler.Acknowledge)

	// Leave records
	auth.GET("/leaves", leaveHandler.GetByDateRange)
	auth.POST("/leaves", leaveHandler.Upsert)
	auth.DELETE("/leaves/:date", leaveHandler.Delete)

	// Admin routes
	admin := auth.Group("/admin", middleware.AdminOnly())

	// Task masters management
	admin.GET("/task-masters", taskMasterHandler.GetAll)
	admin.POST("/task-masters", taskMasterHandler.Create)
	admin.PUT("/task-masters/:id", taskMasterHandler.Update)
	admin.PATCH("/task-masters/:id/toggle", taskMasterHandler.ToggleActive)

	// 大項目管理
	admin.GET("/task-major-categories", taskCategoryHandler.GetAllMajor)
	admin.POST("/task-major-categories", taskCategoryHandler.CreateMajor)
	admin.PUT("/task-major-categories/:id", taskCategoryHandler.UpdateMajor)
	admin.PATCH("/task-major-categories/:id/toggle", taskCategoryHandler.ToggleMajorActive)
	admin.DELETE("/task-major-categories/:id", taskCategoryHandler.DeleteMajor)

	// 中項目管理
	admin.GET("/task-middle-categories", taskCategoryHandler.GetAllMiddle)
	admin.POST("/task-middle-categories", taskCategoryHandler.CreateMiddle)
	admin.PUT("/task-middle-categories/:id", taskCategoryHandler.UpdateMiddle)
	admin.PATCH("/task-middle-categories/:id/toggle", taskCategoryHandler.ToggleMiddleActive)
	admin.DELETE("/task-middle-categories/:id", taskCategoryHandler.DeleteMiddle)

	// Team
	admin.GET("/team/dashboard", teamHandler.Dashboard)
	admin.GET("/team/weekly-compare", teamHandler.WeeklyCompare)
	admin.GET("/team/input-status", teamHandler.InputStatus)
	admin.GET("/members/:id/entries", teamHandler.MemberEntries)
	admin.GET("/members/:id/views/by-task", teamHandler.MemberTaskView)

	// Users
	admin.GET("/users", userHandler.GetAll)
	admin.POST("/users", userHandler.Create)
	admin.PUT("/users/:id", userHandler.Update)
	admin.DELETE("/users/:id", userHandler.Delete)

	// Groups
	admin.GET("/groups", groupHandler.GetAll)
	admin.POST("/groups", groupHandler.Create)
	admin.PUT("/groups/:id", groupHandler.Update)
	admin.DELETE("/groups/:id", groupHandler.Delete)

	log.Printf("Server starting on port %s", cfg.Port)
	e.Logger.Fatal(e.Start(fmt.Sprintf(":%s", cfg.Port)))
}

func seedAdmin(userRepo *repository.UserRepo) {
	count, err := userRepo.Count()
	if err != nil || count > 0 {
		return
	}
	hash, err := service.HashPassword("admin123")
	if err != nil {
		log.Printf("Failed to hash admin password: %v", err)
		return
	}
	_, err = userRepo.Create("admin", hash, "管理者", "admin", nil)
	if err != nil {
		log.Printf("Failed to seed admin user: %v", err)
		return
	}
	log.Println("Seeded admin user (username: admin, password: admin123)")
}
