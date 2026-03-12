import { useState } from 'react';
import { useWeekView } from '../../../hooks/useWeekView';
import { getCurrentWeek } from '../../../utils/date';
import { effortToHours } from '../../../utils/effort';
import WeekSelector from '../../common/WeekSelector';

export default function WeekView() {
  const [week, setWeek] = useState(getCurrentWeek);
  const { data, loading } = useWeekView(week);

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (!data) {
    return <p className="text-gray-400 py-8 text-center">データがありません</p>;
  }

  return (
    <div>
      <div className="mb-4">
        <WeekSelector value={week} onChange={setWeek} />
      </div>

      <div className="space-y-3">
        {data.days.map((day) => {
          const isEnough = day.total_effort >= 16;
          return (
            <div key={day.date} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div
                className={`px-4 py-2 flex items-center justify-between ${
                  isEnough ? 'bg-green-50' : day.total_effort > 0 ? 'bg-yellow-50' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{day.date}</span>
                  <span className="text-sm text-gray-500">({day.weekday})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold text-sm ${
                      isEnough ? 'text-green-700' : 'text-orange-600'
                    }`}
                  >
                    {effortToHours(day.total_effort)}
                  </span>
                  {isEnough ? (
                    <span className="text-green-600">&#10003;</span>
                  ) : (
                    <span className="text-orange-500 text-xs">8h未満</span>
                  )}
                </div>
              </div>
              {day.entries.length > 0 && (
                <div className="px-4 py-2 divide-y divide-gray-100">
                  {day.entries.map((entry) => (
                    <div key={entry.id} className="py-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm text-gray-800 truncate">
                          {entry.task_master_name || '(不明)'}
                        </span>
                        {entry.memo && (
                          <span className="text-xs text-gray-400 truncate">{entry.memo}</span>
                        )}
                      </div>
                      <span className="text-sm text-blue-600 font-medium flex-shrink-0 ml-2">
                        {effortToHours(entry.effort)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {data.task_summary.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">作業別サマリー</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-1.5 text-left">作業名</th>
                  <th className="border border-gray-300 px-3 py-1.5 text-center">合計</th>
                  {data.days.map((day) => (
                    <th key={day.date} className="border border-gray-300 px-2 py-1.5 text-center">
                      {day.weekday}
                    </th>
                  ))}
                  <th className="border border-gray-300 px-3 py-1.5 text-center">割合</th>
                </tr>
              </thead>
              <tbody>
                {data.task_summary.map((ts) => (
                  <tr key={ts.task_master.id}>
                    <td className="border border-gray-300 px-3 py-1.5">
                      {ts.task_master.name}
                    </td>
                    <td className="border border-gray-300 px-3 py-1.5 text-center font-medium">
                      {effortToHours(ts.total_effort)}
                    </td>
                    {data.days.map((day) => (
                      <td
                        key={day.date}
                        className="border border-gray-300 px-2 py-1.5 text-center"
                      >
                        {(ts.daily_efforts[day.date] || 0) > 0
                          ? effortToHours(ts.daily_efforts[day.date])
                          : ''}
                      </td>
                    ))}
                    <td className="border border-gray-300 px-3 py-1.5 text-center">
                      {ts.percentage.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-gray-50 rounded-md flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">週合計</span>
        <span className="font-bold text-gray-800">
          {effortToHours(data.week_total)} / {effortToHours(data.week_target)}
        </span>
      </div>
    </div>
  );
}
