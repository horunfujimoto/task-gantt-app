import { useState } from 'react';
import { useMonthView } from '../../../hooks/useMonthView';
import { getCurrentMonth, getWeekdayName, isWeekday } from '../../../utils/date';
import { effortToHours } from '../../../utils/effort';
import { parseISO } from 'date-fns';
import MonthSelector from '../../common/MonthSelector';

export default function MonthView() {
  const [month, setMonth] = useState(getCurrentMonth);
  const { data, loading } = useMonthView(month);

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (!data) {
    return <p className="text-gray-400 py-8 text-center">データがありません</p>;
  }

  const weekdayHeaders = ['月', '火', '水', '木', '金', '土', '日'];

  const firstDate = parseISO(data.days[0]?.date || `${month}-01`);
  let startDow = firstDate.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;

  const calendarCells: (typeof data.days[number] | null)[] = [];
  for (let i = 0; i < startDow; i++) {
    calendarCells.push(null);
  }
  for (const day of data.days) {
    calendarCells.push(day);
  }
  while (calendarCells.length % 7 !== 0) {
    calendarCells.push(null);
  }

  const weeks: (typeof calendarCells)[] = [];
  for (let i = 0; i < calendarCells.length; i += 7) {
    weeks.push(calendarCells.slice(i, i + 7));
  }

  return (
    <div>
      <div className="mb-4">
        <MonthSelector value={month} onChange={setMonth} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {weekdayHeaders.map((wh) => (
                <th
                  key={wh}
                  className="border border-gray-300 bg-gray-100 px-2 py-1 text-center text-sm w-[14.28%]"
                >
                  {wh}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((cell, ci) => {
                  if (!cell) {
                    return (
                      <td
                        key={ci}
                        className="border border-gray-200 bg-gray-50 h-24 align-top p-1"
                      />
                    );
                  }
                  const d = parseISO(cell.date);
                  const isWd = isWeekday(d);
                  const isShort = isWd && cell.total_effort < 16 && cell.total_effort > 0;
                  const isMissing = isWd && cell.total_effort === 0;
                  let bgClass = 'bg-white';
                  if (isMissing) bgClass = 'bg-red-50';
                  else if (isShort) bgClass = 'bg-yellow-50';

                  return (
                    <td
                      key={ci}
                      className={`border border-gray-200 h-24 align-top p-1.5 ${bgClass}`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          {d.getDate()}
                        </span>
                        {cell.total_effort > 0 && (
                          <span
                            className={`text-xs font-bold ${
                              cell.total_effort >= 16
                                ? 'text-green-600'
                                : 'text-orange-600'
                            }`}
                          >
                            {effortToHours(cell.total_effort)}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 space-y-0.5">
                        {cell.top_tasks.slice(0, 3).map((task, ti) => (
                          <div
                            key={ti}
                            className="text-[10px] text-gray-500 truncate"
                          >
                            {task}
                          </div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.task_summary.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">月間作業別サマリー</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-1.5 text-left">作業名</th>
                  <th className="border border-gray-300 px-3 py-1.5 text-center">合計</th>
                  <th className="border border-gray-300 px-3 py-1.5 text-center">割合</th>
                </tr>
              </thead>
              <tbody>
                {data.task_summary.map((ts) => (
                  <tr key={ts.task_master.id}>
                    <td className="border border-gray-300 px-3 py-1.5">{ts.task_master.name}</td>
                    <td className="border border-gray-300 px-3 py-1.5 text-center font-medium">
                      {effortToHours(ts.total_effort)}
                    </td>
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
        <span className="text-sm font-medium text-gray-700">月合計</span>
        <span className="font-bold text-gray-800">
          {effortToHours(data.month_total)} / {effortToHours(data.month_target)}
        </span>
      </div>
    </div>
  );
}
