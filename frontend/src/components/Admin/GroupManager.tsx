import { useState, useEffect } from 'react';
import type { Group } from '../../types';
import * as groupsApi from '../../api/groups';
import { Button, Badge, SectionCard } from '../atoms';

export default function GroupManager() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');

  const fetchAll = () => {
    setLoading(true);
    groupsApi
      .getAll()
      .then((list) => setGroups(list))
      .catch(() => setGroups([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const resetForm = () => {
    setFormName('');
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleAdd = async () => {
    if (!formName.trim()) return;
    try {
      await groupsApi.create({ name: formName.trim() });
      resetForm();
      fetchAll();
    } catch {
      alert('グループ作成に失敗しました');
    }
  };

  const startEdit = (group: Group) => {
    setEditingId(group.id);
    setFormName(group.name);
    setShowAddForm(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !formName.trim()) return;
    try {
      await groupsApi.update(editingId, { name: formName.trim() });
      resetForm();
      fetchAll();
    } catch {
      alert('グループ更新に失敗しました');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('このグループを削除しますか？')) return;
    try {
      await groupsApi.del(id);
      fetchAll();
    } catch {
      alert('削除に失敗しました');
    }
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  return (
    <SectionCard title="グループ管理">
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={() => {
          resetForm();
          setShowAddForm(true);
        }}>追加</Button>
      </div>

      {showAddForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
          <h3 className="text-sm font-semibold mb-3">新規グループ</h3>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-600 mb-1">グループ名</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full"
                placeholder="グループ名"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd}>保存</Button>
              <Button variant="secondary" size="sm" onClick={resetForm}>キャンセル</Button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-3 py-2 text-left">グループ名</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-32">操作</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.id}>
                {editingId === group.id ? (
                  <>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUpdate();
                          if (e.key === 'Escape') resetForm();
                        }}
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <div className="flex justify-center gap-1">
                        <Button size="sm" onClick={handleUpdate}>保存</Button>
                        <Button variant="secondary" size="sm" onClick={resetForm}>取消</Button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="border border-gray-300 px-3 py-2 font-medium">
                      {group.name}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <div className="flex justify-center gap-2">
                        <Button variant="outline-primary" size="sm" onClick={() => startEdit(group)}>編集</Button>
                        <Button variant="error" size="sm" onClick={() => handleDelete(group.id)}>削除</Button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {groups.length === 0 && (
        <p className="text-gray-400 text-sm py-8 text-center">グループがありません</p>
      )}
    </SectionCard>
  );
}
