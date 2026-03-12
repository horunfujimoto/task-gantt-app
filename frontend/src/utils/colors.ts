export const WEEKDAY_COLORS: Record<number, string> = {
  1: '#9B59B6',
  2: '#E74C3C',
  3: '#3498DB',
  4: '#2ECC71',
  5: '#F1C40F',
  6: '#BDC3C7',
  0: '#BDC3C7',
};

export const WEEKDAY_BG: Record<number, string> = {
  1: 'bg-purple-200',
  2: 'bg-red-200',
  3: 'bg-blue-200',
  4: 'bg-green-200',
  5: 'bg-yellow-200',
  6: 'bg-gray-100',
  0: 'bg-gray-100',
};

export function getWeekdayColor(date: Date): string {
  return WEEKDAY_COLORS[date.getDay()] || '#BDC3C7';
}
