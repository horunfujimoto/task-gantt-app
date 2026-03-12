import { prevMonth, nextMonth } from '../../utils/date';
import { Button } from '../atoms';

interface MonthSelectorProps {
  value: string;
  onChange: (month: string) => void;
}

export default function MonthSelector({ value, onChange }: MonthSelectorProps) {
  const [year, month] = value.split('-');
  const displayText = `${year}年${parseInt(month)}月`;

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline-secondary" size="sm" onClick={() => onChange(prevMonth(value))}>&lt;</Button>
      <span className="text-lg font-medium min-w-[140px] text-center">{displayText}</span>
      <Button variant="outline-secondary" size="sm" onClick={() => onChange(nextMonth(value))}>&gt;</Button>
    </div>
  );
}
