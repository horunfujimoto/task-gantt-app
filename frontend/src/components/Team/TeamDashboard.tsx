import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTeamDashboard } from '../../hooks/useTeamDashboard';
import { effortToHours } from '../../utils/effort';
import { getWeekdayName } from '../../utils/date';
import { parseISO } from 'date-fns';
import { SectionCard } from '../atoms';

const periods = [
  { value: 'this-week', label: '今週' },
  { value: 'last-week', label: '先週' },
  { value: 'this-month', label: '今月' },
];

export default function TeamDashboard() {
  const [period, setPeriod] = useState('this-week');
  const { data, loading, error } = useTeamDashboard(period);

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (error) {
    return <p className="text-red-500 py-8 text-center">{error}</p>;
  }

  if (!data) {
    return <p className="text-gray-400 py-8 text-center">データがありません</p>;
  }

  const dates = Object.keys(data.rows[0]?.daily_totals || {}).sort();

  return (
    <SectionCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">チームダッシュボード</h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {periods.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {data.alerts.length > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
          <div className="text-sm font-semibold text-red-700 mb-1">アラート</div>
          <ul className="text-sm text-red-600 space-y-0.5">
            {data.alerts.map((alert, i) => (
              <li key={i}>
                {alert.user_name} - {alert.date}:{' '}
                {alert.type === 'missing'
                  ? '未入力'
                  : `${effortToHours(alert.effort)} (8h不足)`}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-3 py-2 text-left">メンバー</th>
              {dates.map((d) => (
                <th key={d} className="border border-gray-300 px-3 py-2 text-center">
                  <div>{parseISO(d).getDate()}</div>
                  <div className="text-xs text-gray-500">{getWeekdayName(d)}</div>
                </th>
              ))}
              <th className="border border-gray-300 px-3 py-2 text-center">週合計</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.user.id}>
                <td className="border border-gray-300 px-3 py-2">
                  <Link
                    to={`/members/${row.user.id}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {row.user.display_name}
                  </Link>
                </td>
                {dates.map((d) => {
                  const effort = row.daily_totals[d] || 0;
                  let bgClass = '';
                  if (effort === 0) bgClass = 'bg-red-100';
                  else if (effort < 16) bgClass = 'bg-yellow-100';
                  else bgClass = 'bg-green-100';
                  return (
                    <td
                      key={d}
                      className={`border border-gray-300 px-3 py-2 text-center ${bgClass}`}
                    >
                      {effort > 0 ? effortToHours(effort) : '-'}
                    </td>
                  );
                })}
                <td className="border border-gray-300 px-3 py-2 text-center font-bold">
                  {effortToHours(row.week_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
