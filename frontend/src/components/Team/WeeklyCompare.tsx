import { useState, useEffect } from 'react';
import type { User } from '../../types';
import * as usersApi from '../../api/users';
import * as teamApi from '../../api/team';
import { getCurrentWeek, getWeekdayName } from '../../utils/date';
import { effortToHours } from '../../utils/effort';
import WeekSelector from '../common/WeekSelector';
import { SectionCard } from '../atoms';

interface CompareUser {
  user_id: string;
  display_name: string;
  daily_totals: Record<string, number>;
  week_total: number;
}

export default function WeeklyCompare() {
  const [week, setWeek] = useState(getCurrentWeek);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareData, setCompareData] = useState<CompareUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    usersApi
      .getAll()
      .then((list) => setUsers(list))
      .catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setCompareData([]);
      return;
    }
    setLoading(true);
    teamApi
      .weeklyCompare(week, selectedIds)
      .then((data) => setCompareData(data.users))
      .catch(() => setCompareData([]))
      .finally(() => setLoading(false));
  }, [week, selectedIds]);

  const toggleUser = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const allDates = compareData.length > 0
    ? Object.keys(compareData[0].daily_totals).sort()
    : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">週次比較</h2>
        <WeekSelector value={week} onChange={setWeek} />
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">
          メンバーを選択（最大4名）
        </p>
        <div className="flex flex-wrap gap-2">
          {users.map((u) => (
            <label
              key={u.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-sm cursor-pointer transition-colors ${
                selectedIds.includes(u.id)
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(u.id)}
                onChange={() => toggleUser(u.id)}
                className="sr-only"
              />
              {u.display_name}
            </label>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 py-8 text-center">読み込み中...</p>
      ) : compareData.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">
          メンバーを選択してください
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {compareData.map((cu) => (
              <SectionCard key={cu.user_id}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{cu.display_name}</h3>
                  <span className="text-sm font-bold text-blue-600">
                    {effortToHours(cu.week_total)}
                  </span>
                </div>
                <div className="space-y-1">
                  {allDates.map((d) => {
                    const effort = cu.daily_totals[d] || 0;
                    return (
                      <div key={d} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {d} ({getWeekdayName(d)})
                        </span>
                        <span
                          className={`font-medium ${
                            effort >= 16
                              ? 'text-green-600'
                              : effort > 0
                              ? 'text-orange-600'
                              : 'text-red-500'
                          }`}
                        >
                          {effort > 0 ? effortToHours(effort) : '-'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-2 text-left">日付</th>
                  {compareData.map((cu) => (
                    <th
                      key={cu.user_id}
                      className="border border-gray-300 px-3 py-2 text-center"
                    >
                      {cu.display_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allDates.map((d) => (
                  <tr key={d}>
                    <td className="border border-gray-300 px-3 py-2">
                      {d} ({getWeekdayName(d)})
                    </td>
                    {compareData.map((cu) => {
                      const effort = cu.daily_totals[d] || 0;
                      return (
                        <td
                          key={cu.user_id}
                          className="border border-gray-300 px-3 py-2 text-center"
                        >
                          {effort > 0 ? effortToHours(effort) : '-'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="font-bold bg-gray-50">
                  <td className="border border-gray-300 px-3 py-2">合計</td>
                  {compareData.map((cu) => (
                    <td
                      key={cu.user_id}
                      className="border border-gray-300 px-3 py-2 text-center"
                    >
                      {effortToHours(cu.week_total)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
