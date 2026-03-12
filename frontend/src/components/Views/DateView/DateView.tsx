import { useState } from 'react';
import { useDateView } from '../../../hooks/useDateView';
import { getToday, formatTime } from '../../../utils/date';
import { effortToHours } from '../../../utils/effort';
import { getWeekdayColor } from '../../../utils/colors';
import { parseISO } from 'date-fns';
import DateSelector from '../../common/DateSelector';

export default function DateView() {
  const [date, setDate] = useState(getToday);
  const { data, loading } = useDateView(date);

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (!data) {
    return <p className="text-gray-400 py-8 text-center">データがありません</p>;
  }

  return (
    <div>
      <div className="mb-4">
        <DateSelector value={date} onChange={setDate} />
      </div>

      {data.entries.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">この日の作業はありません</p>
      ) : (
        <div className="space-y-2">
          {data.entries.map((entry) => {
            const color =
              entry.task_master_color || getWeekdayColor(parseISO(entry.work_date));
            return (
              <div
                key={entry.id}
                className="bg-white rounded-lg shadow-sm p-4 border-l-4"
                style={{ borderLeftColor: color }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-800">
                      {entry.task_master_name || '(不明な作業)'}
                    </div>
                    {entry.start_time && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        開始: {formatTime(entry.start_time!)}
                      </div>
                    )}
                    {entry.memo && (
                      <div className="text-sm text-gray-500 mt-1">{entry.memo}</div>
                    )}
                  </div>
                  <div
                    className="text-sm font-bold px-2 py-1 rounded"
                    style={{ backgroundColor: color + '22', color }}
                  >
                    {effortToHours(entry.effort)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 p-3 bg-gray-50 rounded-md flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">合計</span>
        <span className="font-bold text-gray-800">{effortToHours(data.total_effort)}</span>
      </div>
    </div>
  );
}
