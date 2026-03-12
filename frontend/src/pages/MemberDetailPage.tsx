import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ViewTabs from '../components/Views/ViewTabs';
import { getToday } from '../utils/date';
import client from '../api/client';
import type { User } from '../types';

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState('task');

  useEffect(() => {
    if (id) {
      client.get(`/admin/users`).then((res) => {
        const found = res.data.find((u: User) => u.id === id);
        if (found) setUser(found);
      });
    }
  }, [id]);

  if (!user) return <div className="p-4">読み込み中...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{user.display_name} のシート</h2>
      <div className="border-b border-gray-200 mb-4">
        <nav className="flex gap-1">
          {[
            { key: 'task', label: '作業ベース' },
            { key: 'date', label: '日付ベース' },
            { key: 'week', label: '週ベース' },
            { key: 'month', label: '月ベース' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === t.key
                  ? 'border-[#28a0d9] text-[#28a0d9]'
                  : 'border-transparent text-gray-500 hover:text-gray-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
      <ViewTabs activeTab={tab} date={getToday()} userId={id} />
    </div>
  );
}
