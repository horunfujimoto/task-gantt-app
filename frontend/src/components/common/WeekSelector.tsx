import { prevWeek, nextWeek, getWeekDates, formatDate } from '../../utils/date';
import { format } from 'date-fns';
import { Button } from '../atoms';

interface WeekSelectorProps {
  value: string;
  onChange: (week: string) => void;
}

export default function WeekSelector({ value, onChange }: WeekSelectorProps) {
  const dates = getWeekDates(value);
  const mon = dates[0];
  const fri = dates[4];
  const rangeText = `${format(mon, 'yyyy/MM/dd')} ~ ${format(fri, 'MM/dd')}`;

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline-secondary" size="sm" onClick={() => onChange(prevWeek(value))}>&lt;</Button>
      <span className="text-lg font-medium min-w-[200px] text-center">{rangeText}</span>
      <Button variant="outline-secondary" size="sm" onClick={() => onChange(nextWeek(value))}>&gt;</Button>
    </div>
  );
}
