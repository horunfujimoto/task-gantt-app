package repository

import (
	"github.com/jmoiron/sqlx"
	"task-gantt-app/model"
)

type TaskCategoryRepo struct {
	db *sqlx.DB
}

func NewTaskCategoryRepo(db *sqlx.DB) *TaskCategoryRepo {
	return &TaskCategoryRepo{db: db}
}

// ===== 大項目 =====

func (r *TaskCategoryRepo) GetAllMajor() ([]model.TaskMajorCategory, error) {
	var cats []model.TaskMajorCategory
	err := r.db.Select(&cats, "SELECT * FROM task_major_categories ORDER BY sort_order, name")
	return cats, err
}

func (r *TaskCategoryRepo) GetActiveMajor() ([]model.TaskMajorCategory, error) {
	var cats []model.TaskMajorCategory
	err := r.db.Select(&cats, "SELECT * FROM task_major_categories WHERE is_active = true ORDER BY sort_order, name")
	return cats, err
}

func (r *TaskCategoryRepo) CreateMajor(name string, sortOrder int) (*model.TaskMajorCategory, error) {
	var c model.TaskMajorCategory
	err := r.db.Get(&c, `
		INSERT INTO task_major_categories (name, sort_order) VALUES ($1, $2) RETURNING *`,
		name, sortOrder)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) UpdateMajor(id, name string, sortOrder int) (*model.TaskMajorCategory, error) {
	var c model.TaskMajorCategory
	err := r.db.Get(&c, `
		UPDATE task_major_categories SET name = $1, sort_order = $2, updated_at = NOW()
		WHERE id = $3 RETURNING *`,
		name, sortOrder, id)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) ToggleMajorActive(id string) (*model.TaskMajorCategory, error) {
	var c model.TaskMajorCategory
	err := r.db.Get(&c, `
		UPDATE task_major_categories SET is_active = NOT is_active, updated_at = NOW()
		WHERE id = $1 RETURNING *`, id)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) DeleteMajor(id string) error {
	_, err := r.db.Exec("DELETE FROM task_major_categories WHERE id = $1", id)
	return err
}

// ===== 中項目 =====

func (r *TaskCategoryRepo) GetAllMiddle() ([]model.TaskMiddleCategoryWithMajor, error) {
	var cats []model.TaskMiddleCategoryWithMajor
	err := r.db.Select(&cats, `
		SELECT mc.*, maj.name as major_category_name
		FROM task_middle_categories mc
		JOIN task_major_categories maj ON mc.major_category_id = maj.id
		ORDER BY maj.sort_order, maj.name, mc.sort_order, mc.name`)
	return cats, err
}

func (r *TaskCategoryRepo) GetActiveMiddle() ([]model.TaskMiddleCategoryWithMajor, error) {
	var cats []model.TaskMiddleCategoryWithMajor
	err := r.db.Select(&cats, `
		SELECT mc.*, maj.name as major_category_name
		FROM task_middle_categories mc
		JOIN task_major_categories maj ON mc.major_category_id = maj.id
		WHERE mc.is_active = true AND maj.is_active = true
		ORDER BY maj.sort_order, maj.name, mc.sort_order, mc.name`)
	return cats, err
}

func (r *TaskCategoryRepo) GetMiddleByMajorID(majorID string) ([]model.TaskMiddleCategory, error) {
	var cats []model.TaskMiddleCategory
	err := r.db.Select(&cats, `
		SELECT * FROM task_middle_categories WHERE major_category_id = $1 ORDER BY sort_order, name`, majorID)
	return cats, err
}

func (r *TaskCategoryRepo) CreateMiddle(majorCategoryID, name string, sortOrder int) (*model.TaskMiddleCategory, error) {
	var c model.TaskMiddleCategory
	err := r.db.Get(&c, `
		INSERT INTO task_middle_categories (major_category_id, name, sort_order) VALUES ($1, $2, $3) RETURNING *`,
		majorCategoryID, name, sortOrder)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) UpdateMiddle(id, majorCategoryID, name string, sortOrder int) (*model.TaskMiddleCategory, error) {
	var c model.TaskMiddleCategory
	err := r.db.Get(&c, `
		UPDATE task_middle_categories SET major_category_id = $1, name = $2, sort_order = $3, updated_at = NOW()
		WHERE id = $4 RETURNING *`,
		majorCategoryID, name, sortOrder, id)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) ToggleMiddleActive(id string) (*model.TaskMiddleCategory, error) {
	var c model.TaskMiddleCategory
	err := r.db.Get(&c, `
		UPDATE task_middle_categories SET is_active = NOT is_active, updated_at = NOW()
		WHERE id = $1 RETURNING *`, id)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *TaskCategoryRepo) DeleteMiddle(id string) error {
	_, err := r.db.Exec("DELETE FROM task_middle_categories WHERE id = $1", id)
	return err
}

// ===== 階層ツリー取得 =====

func (r *TaskCategoryRepo) GetCategoryTree() ([]model.TaskCategoryTree, error) {
	majors, err := r.GetActiveMajor()
	if err != nil {
		return nil, err
	}

	var tree []model.TaskCategoryTree
	for _, maj := range majors {
		middles, err := r.GetMiddleByMajorID(maj.ID)
		if err != nil {
			return nil, err
		}

		var middleWithTasks []model.MiddleCategoryWithTasks
		for _, mid := range middles {
			if !mid.IsActive {
				continue
			}
			var tasks []model.TaskMaster
			err := r.db.Select(&tasks, `
				SELECT * FROM task_masters
				WHERE middle_category_id = $1 AND is_active = true
				ORDER BY sort_order, name`, mid.ID)
			if err != nil {
				return nil, err
			}
			if tasks == nil {
				tasks = []model.TaskMaster{}
			}
			middleWithTasks = append(middleWithTasks, model.MiddleCategoryWithTasks{
				MiddleCategory: mid,
				TaskMasters:    tasks,
			})
		}
		if middleWithTasks == nil {
			middleWithTasks = []model.MiddleCategoryWithTasks{}
		}

		tree = append(tree, model.TaskCategoryTree{
			MajorCategory:    maj,
			MiddleCategories: middleWithTasks,
		})
	}

	if tree == nil {
		tree = []model.TaskCategoryTree{}
	}
	return tree, nil
}
