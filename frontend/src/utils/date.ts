import { format, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, getISOWeek, getYear, parseISO, getDay } from 'date-fns';
import { ja } from 'date-fns/locale';

export const WEEKDAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'M/d(E)', { locale: ja });
}

export function formatMonth(date: Date): string {
  return format(date, 'yyyy-MM');
}

export function formatWeek(date: Date): string {
  const y = getYear(date);
  const w = getISOWeek(date);
  return `${y}-W${String(w).padStart(2, '0')}`;
}

export function getWeekDates(weekStr: string): Date[] {
  const [yearStr, weekPart] = weekStr.split('-W');
  const year = parseInt(yearStr);
  const week = parseInt(weekPart);

  const jan4 = new Date(year, 0, 4);
  const jan4Week = getISOWeek(jan4);
  const dayOffset = (week - jan4Week) * 7;
  let monday = addDays(jan4, dayOffset);
  while (monday.getDay() !== 1) {
    monday = addDays(monday, -1);
  }

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(monday, i));
  }
  return dates;
}

export function getMonthDates(monthStr: string): Date[] {
  const date = parseISO(monthStr + '-01');
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const dates: Date[] = [];
  let d = start;
  while (d <= end) {
    dates.push(d);
    d = addDays(d, 1);
  }
  return dates;
}

export function getWeekdayName(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return WEEKDAY_NAMES[getDay(d)];
}

/**
 * Format a time string, extracting HH:mm from ISO timestamp like "0000-01-01T08:00:00Z"
 */
export function formatTime(value: string): string {
  if (!value) return '';
  // Already in HH:mm format
  if (/^\d{2}:\d{2}$/.test(value)) return value;
  // ISO timestamp: extract time portion
  const match = value.match(/T(\d{2}:\d{2})/);
  if (match) return match[1];
  return value;
}

/**
 * Format a datetime string to "yyyy-MM-dd HH:mm"
 */
export function formatDateTime(value: string): string {
  if (!value) return '';
  try {
    const d = parseISO(value);
    return format(d, 'yyyy-MM-dd HH:mm');
  } catch {
    return value;
  }
}

/**
 * Extract date portion from ISO timestamp, returning yyyy-MM-dd
 */
export function formatDateFromISO(value: string): string {
  if (!value) return '';
  // Already in yyyy-MM-dd format
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  // ISO timestamp: extract date portion
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  try {
    const d = parseISO(value);
    return format(d, 'yyyy-MM-dd');
  } catch {
    return value;
  }
}

export function isWeekday(date: Date): boolean {
  const day = date.getDay();
  return day >= 1 && day <= 5;
}

export function getCurrentWeek(): string {
  return formatWeek(new Date());
}

export function getCurrentMonth(): string {
  return formatMonth(new Date());
}

export function getToday(): string {
  return formatDate(new Date());
}

export function prevWeek(weekStr: string): string {
  const dates = getWeekDates(weekStr);
  return formatWeek(addDays(dates[0], -7));
}

export function nextWeek(weekStr: string): string {
  const dates = getWeekDates(weekStr);
  return formatWeek(addDays(dates[0], 7));
}

export function prevMonth(monthStr: string): string {
  const d = parseISO(monthStr + '-01');
  const prev = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  return formatMonth(prev);
}

export function nextMonth(monthStr: string): string {
  const d = parseISO(monthStr + '-01');
  const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  return formatMonth(next);
}
