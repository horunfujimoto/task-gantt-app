import type { InputCheckDay } from '../../types';
import { effortToHours } from '../../utils/effort';
import { Button } from '../atoms';

interface InputCheckModalProps {
  days: InputCheckDay[];
  onGoToInput: (date: string) => void;
  onLater: () => void;
  onAcknowledge: (date: string) => void;
}

export default function InputCheckModal({
  days,
  onGoToInput,
  onLater,
  onAcknowledge,
}: InputCheckModalProps) {
  const unacknowledged = days.filter((d) => !d.acknowledged);

  if (unacknowledged.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-orange-600">
            入力不足の日があります
          </h2>
        </div>
        <div className="p-6">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {unacknowledged.map((day) => {
              const shortfall = day.target - day.total_effort;
              return (
                <div
                  key={day.date}
                  className="flex items-center justify-between bg-orange-50 rounded-md p-3"
                >
                  <div>
                    <span className="font-medium text-gray-800">{day.date}</span>
                    {day.leave_type === 'hourly' && (
                      <span className="ml-1 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                        時間給 {day.leave_hours}h
                      </span>
                    )}
                    <span className="ml-2 text-sm text-gray-500">
                      現在: {effortToHours(day.total_effort)} / 目標: {effortToHours(day.target)}
                    </span>
                    <span className="ml-2 text-sm text-red-600 font-medium">
                      (-{effortToHours(shortfall)})
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" onClick={() => onGoToInput(day.date)}>入力しに行く</Button>
                    <Button variant="secondary" size="sm" onClick={() => onAcknowledge(day.date)}>問題なし</Button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline-secondary" onClick={onLater}>あとで確認</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
