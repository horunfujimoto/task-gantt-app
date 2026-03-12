import { parseISO, addDays } from 'date-fns';
import { formatDate, formatDateDisplay } from '../../utils/date';
import { Button } from '../atoms';

interface DateSelectorProps {
  value: string;
  onChange: (date: string) => void;
}

export default function DateSelector({ value, onChange }: DateSelectorProps) {
  const handlePrev = () => {
    const d = parseISO(value);
    onChange(formatDate(addDays(d, -1)));
  };

  const handleNext = () => {
    const d = parseISO(value);
    onChange(formatDate(addDays(d, 1)));
  };

  const displayText = value ? formatDateDisplay(value) : '';

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline-secondary" size="sm" onClick={handlePrev}>&lt;</Button>
      <span className="text-lg font-medium min-w-[140px] text-center">{displayText}</span>
      <Button variant="outline-secondary" size="sm" onClick={handleNext}>&gt;</Button>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ml-2 border border-gray-300 rounded px-2 py-1 text-sm"
      />
    </div>
  );
}
