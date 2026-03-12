import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Group } from '../../types';
import { useInputStatus } from '../../hooks/useInputStatus';
import { effortToHours } from '../../utils/effort';
import * as groupsApi from '../../api/groups';
import { SectionCard, Badge } from '../atoms';

const periods = [
  { value: 'this-week', label: '今週' },
  { value: 'last-week', label: '先週' },
  { value: 'this-month', label: '今月' },
];

export default function InputStatusMonitor() {
  const [period, setPeriod] = useState('this-week');
  const [groupId, setGroupId] = useState('');
  const [groups, setGroups] = useState<Group[]>([]);
  const { rows, loading, error } = useInputStatus(period, groupId || undefined);

  useEffect(() => {
    groupsApi
      .getAll()
      .then((list) => setGroups(list))
      .catch(() => setGroups([]));
  }, []);

  const missingRows = rows.filter((r) => r.status === 'missing');
  const insufficientRows = rows.filter((r) => r.status === 'insufficient');
  const acknowledgedRows = rows.filter((r) => r.status === 'acknowledged');

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  if (error) {
    return <p className="text-red-500 py-8 text-center">{error}</p>;
  }

  return (
    <SectionCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">入力状況</h2>
        <div className="flex items-center gap-2">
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
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全グループ</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">問題のある入力はありません</p>
      ) : (
        <>
          {missingRows.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-red-700 mb-2">
                未入力 ({missingRows.length}件)
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-red-50">
                      <th className="border border-gray-300 px-3 py-2 text-left">名前</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">日付</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">工数</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">状態</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {missingRows.map((row, i) => (
                      <tr key={i}>
                        <td className="border border-gray-300 px-3 py-2">
                          {row.user.display_name}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {row.date}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {effortToHours(row.effort)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <Badge variant="error" size="xs">未入力</Badge>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <Link
                            to={`/members/${row.user.id}`}
                            className="text-blue-600 hover:underline text-xs"
                          >
                            詳細
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {insufficientRows.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-orange-700 mb-2">
                8時間不足 ({insufficientRows.length}件)
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-orange-50">
                      <th className="border border-gray-300 px-3 py-2 text-left">名前</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">日付</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">工数</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">状態</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insufficientRows.map((row, i) => (
                      <tr key={i}>
                        <td className="border border-gray-300 px-3 py-2">
                          {row.user.display_name}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {row.date}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {effortToHours(row.effort)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <Badge variant="warning" size="xs">不足</Badge>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <Link
                            to={`/members/${row.user.id}`}
                            className="text-blue-600 hover:underline text-xs"
                          >
                            詳細
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </SectionCard>
  );
}
