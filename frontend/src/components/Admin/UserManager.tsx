import { useState, useEffect } from 'react';
import type { User, Group } from '../../types';
import * as usersApi from '../../api/users';
import * as groupsApi from '../../api/groups';
import { formatDateFromISO } from '../../utils/date';
import { Button, Badge, SectionCard } from '../atoms';

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formRole, setFormRole] = useState<'admin' | 'member'>('member');
  const [formGroupId, setFormGroupId] = useState('');
  const [formInputStartDate, setFormInputStartDate] = useState('');

  const fetchAll = () => {
    setLoading(true);
    Promise.all([usersApi.getAll(), groupsApi.getAll()])
      .then(([userList, groupList]) => {
        setUsers(userList);
        setGroups(groupList);
      })
      .catch(() => {
        setUsers([]);
        setGroups([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const resetForm = () => {
    setFormUsername('');
    setFormPassword('');
    setFormDisplayName('');
    setFormRole('member');
    setFormGroupId('');
    setFormInputStartDate('');
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleAdd = async () => {
    if (!formUsername.trim() || !formPassword || !formDisplayName.trim()) return;
    try {
      await usersApi.create({
        username: formUsername.trim(),
        password: formPassword,
        display_name: formDisplayName.trim(),
        role: formRole,
        group_id: formGroupId || null,
      });
      resetForm();
      fetchAll();
    } catch {
      alert('ユーザー作成に失敗しました');
    }
  };

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setFormDisplayName(user.display_name);
    setFormRole(user.role);
    setFormGroupId(user.group_id || '');
    setFormInputStartDate(user.input_start_date ? formatDateFromISO(user.input_start_date) : '');
    setFormPassword('');
    setShowAddForm(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !formDisplayName.trim()) return;
    try {
      const data: Parameters<typeof usersApi.update>[1] = {
        display_name: formDisplayName.trim(),
        role: formRole,
        group_id: formGroupId || null,
        input_start_date: formInputStartDate || null,
      };
      if (formPassword) {
        data.password = formPassword;
      }
      await usersApi.update(editingId, data);
      resetForm();
      fetchAll();
    } catch {
      alert('ユーザー更新に失敗しました');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('このユーザーを削除しますか？')) return;
    try {
      await usersApi.del(id);
      fetchAll();
    } catch {
      alert('削除に失敗しました');
    }
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  return (
    <SectionCard title="ユーザー管理">
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={() => {
          resetForm();
          setShowAddForm(true);
        }}>追加</Button>
      </div>

      {showAddForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
          <h3 className="text-sm font-semibold mb-3">新規ユーザー</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">ユーザー名</label>
              <input
                type="text"
                value={formUsername}
                onChange={(e) => setFormUsername(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
                placeholder="username"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">パスワード</label>
              <input
                type="password"
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
                placeholder="password"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">表示名</label>
              <input
                type="text"
                value={formDisplayName}
                onChange={(e) => setFormDisplayName(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
                placeholder="表示名"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">ロール</label>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as 'admin' | 'member')}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
              >
                <option value="member">メンバー</option>
                <option value="admin">管理者</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">グループ</label>
              <select
                value={formGroupId}
                onChange={(e) => setFormGroupId(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
              >
                <option value="">なし</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Button size="sm" onClick={handleAdd}>保存</Button>
            <Button variant="secondary" size="sm" onClick={resetForm}>キャンセル</Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-3 py-2 text-left">ユーザー名</th>
              <th className="border border-gray-300 px-3 py-2 text-left">表示名</th>
              <th className="border border-gray-300 px-3 py-2 text-center">ロール</th>
              <th className="border border-gray-300 px-3 py-2 text-center">グループ</th>
              <th className="border border-gray-300 px-3 py-2 text-center">入力開始日</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-40">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                {editingId === user.id ? (
                  <>
                    <td className="border border-gray-300 px-3 py-2 text-gray-500">
                      {user.username}
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={formDisplayName}
                        onChange={(e) => setFormDisplayName(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <select
                        value={formRole}
                        onChange={(e) =>
                          setFormRole(e.target.value as 'admin' | 'member')
                        }
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                      >
                        <option value="member">メンバー</option>
                        <option value="admin">管理者</option>
                      </select>
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <select
                        value={formGroupId}
                        onChange={(e) => setFormGroupId(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                      >
                        <option value="">なし</option>
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="date"
                        value={formInputStartDate}
                        onChange={(e) => setFormInputStartDate(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <div className="space-y-1">
                        <input
                          type="password"
                          value={formPassword}
                          onChange={(e) => setFormPassword(e.target.value)}
                          className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                          placeholder="新パスワード（任意）"
                        />
                        <div className="flex justify-center gap-1">
                          <Button size="sm" onClick={handleUpdate}>保存</Button>
                          <Button variant="secondary" size="sm" onClick={resetForm}>取消</Button>
                        </div>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="border border-gray-300 px-3 py-2">{user.username}</td>
                    <td className="border border-gray-300 px-3 py-2 font-medium">
                      {user.display_name}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <Badge variant={user.role === 'admin' ? 'primary' : 'secondary'} size="xs">{user.role === 'admin' ? '管理者' : 'メンバー'}</Badge>
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      {user.group_name || '-'}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center text-sm text-gray-600">
                      {user.input_start_date ? formatDateFromISO(user.input_start_date) : '-'}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <div className="flex justify-center gap-2">
                        <Button variant="outline-primary" size="sm" onClick={() => startEdit(user)}>編集</Button>
                        <Button variant="error" size="sm" onClick={() => handleDelete(user.id)}>削除</Button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <p className="text-gray-400 text-sm py-8 text-center">ユーザーがいません</p>
      )}
    </SectionCard>
  );
}
