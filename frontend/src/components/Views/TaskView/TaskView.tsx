import { useState } from 'react';
import { useTaskView } from '../../../hooks/useTaskView';
import { getCurrentMonth } from '../../../utils/date';
import { effortToHours } from '../../../utils/effort';
import { WEEKDAY_BG } from '../../../utils/colors';
import { getMonthDates, formatDate, getWeekdayName } from '../../../utils/date';
import { parseISO } from 'date-fns';
import MonthSelector from '../../common/MonthSelector';

export default function TaskView() {
  const [month, setMonth] = useState(getCurrentMonth);
  const { data, loading } = useTaskView(month);

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (!data) {
    return <p className="text-gray-400 py-8 text-center">データがありません</p>;
  }

  const dates = getMonthDates(month);

  return (
    <div>
      <div className="mb-4">
        <MonthSelector value={month} onChange={setMonth} />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border border-gray-300 bg-gray-100 px-2 py-1 text-left sticky left-0 z-10 min-w-[120px]">
                作業項目
              </th>
              {dates.map((d) => {
                const dateStr = formatDate(d);
                const weekday = getWeekdayName(d);
                const dayNum = d.getDay();
                const bgClass = WEEKDAY_BG[dayNum] || '';
                return (
                  <th
                    key={dateStr}
                    className={`border border-gray-300 px-1 py-1 text-center min-w-[40px] ${bgClass}`}
                  >
                    <div>{d.getDate()}</div>
                    <div className="text-[10px] text-gray-500">{weekday}</div>
                  </th>
                );
              })}
              <th className="border border-gray-300 bg-gray-100 px-2 py-1 text-center min-w-[50px]">
                合計
              </th>
            </tr>
          </thead>
          <tbody>
            {data.tasks.map((row) => (
              <tr key={row.task_master.id}>
                <td className="border border-gray-300 px-2 py-1 bg-white sticky left-0 z-10 font-medium">
                  <div className="flex items-center gap-1">
                    {row.task_master.color && (
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: row.task_master.color }}
                      />
                    )}
                    <span className="truncate">{row.task_master.name}</span>
                  </div>
                </td>
                {dates.map((d) => {
                  const dateStr = formatDate(d);
                  const effort = row.daily_efforts[dateStr] || 0;
                  const dayNum = d.getDay();
                  const bgClass = effort > 0 ? WEEKDAY_BG[dayNum] || '' : '';
                  return (
                    <td
                      key={dateStr}
                      className={`border border-gray-300 px-1 py-1 text-center ${bgClass}`}
                      title={`${row.task_master.name}: ${effortToHours(effort)}`}
                    >
                      {effort > 0 ? effortToHours(effort) : ''}
                    </td>
                  );
                })}
                <td className="border border-gray-300 px-2 py-1 text-center bg-gray-50 font-medium">
                  {effortToHours(row.total_effort)}
                </td>
              </tr>
            ))}
            <tr className="font-bold bg-gray-50">
              <td className="border border-gray-300 px-2 py-1 sticky left-0 z-10 bg-gray-50">
                日計
              </td>
              {dates.map((d) => {
                const dateStr = formatDate(d);
                const total = data.daily_totals[dateStr] || 0;
                const isShort = total > 0 && total < 16;
                return (
                  <td
                    key={dateStr}
                    className={`border px-1 py-1 text-center ${
                      isShort ? 'border-red-500 border-2 text-red-600' : 'border-gray-300'
                    }`}
                  >
                    {total > 0 ? effortToHours(total) : ''}
                  </td>
                );
              })}
              <td className="border border-gray-300 px-2 py-1 text-center">
                {effortToHours(
                  Object.values(data.daily_totals).reduce((a, b) => a + b, 0)
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
