export interface User {
  id: string;
  username: string;
  display_name: string;
  role: 'admin' | 'member';
  group_id: string | null;
  group_name?: string | null;
  daily_target_hours: number;
  input_start_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  created_at: string;
}

export interface TaskMaster {
  id: string;
  name: string;
  color: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkEntry {
  id: string;
  user_id: string;
  task_master_id: string;
  task_master_name?: string;
  task_master_color?: string | null;
  work_date: string;
  effort: number;
  memo: string | null;
  start_time: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TaskViewData {
  month: string;
  tasks: TaskViewRow[];
  daily_totals: Record<string, number>;
}

export interface TaskViewRow {
  task_master: TaskMaster;
  total_effort: number;
  daily_efforts: Record<string, number>;
}

export interface DateViewData {
  date: string;
  total_effort: number;
  entries: WorkEntry[];
}

export interface WeekViewData {
  week: string;
  start_date: string;
  end_date: string;
  days: WeekDay[];
  task_summary: TaskSummary[];
  week_total: number;
  week_target: number;
}

export interface WeekDay {
  date: string;
  weekday: string;
  total_effort: number;
  entries: WorkEntry[];
}

export interface TaskSummary {
  task_master: TaskMaster;
  total_effort: number;
  daily_efforts: Record<string, number>;
  percentage: number;
}

export interface MonthViewData {
  month: string;
  days: MonthDay[];
  task_summary: TaskSummary[];
  month_total: number;
  month_target: number;
}

export interface MonthDay {
  date: string;
  weekday: string;
  total_effort: number;
  top_tasks: string[];
}

export interface InputCheckDay {
  date: string;
  total_effort: number;
  target: number;
  acknowledged: boolean;
  leave_type?: string;
  leave_hours?: number;
}

export interface LeaveRecord {
  id: string;
  user_id: string;
  leave_date: string;
  leave_type: 'full_day' | 'hourly';
  hours: number;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamDashboardData {
  rows: TeamDashboardRow[];
  start_date: string;
  end_date: string;
  alerts: InputAlert[];
}

export interface TeamDashboardRow {
  user: User;
  daily_totals: Record<string, number>;
  week_total: number;
}

export interface InputAlert {
  user_name: string;
  date: string;
  effort: number;
  type: 'missing' | 'insufficient';
}

export interface InputStatusRow {
  user: User;
  date: string;
  effort: number;
  status: 'missing' | 'insufficient' | 'acknowledged';
}
