import { useState, useEffect } from 'react';
import type { TaskMaster } from '../../types';
import * as taskMastersApi from '../../api/taskMasters';
import { Button, Badge, SectionCard } from '../atoms';

export default function TaskMasterManager() {
  const [taskMasters, setTaskMasters] = useState<TaskMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formColor, setFormColor] = useState('#3498DB');
  const [formSortOrder, setFormSortOrder] = useState(0);

  const fetchAll = () => {
    setLoading(true);
    taskMastersApi
      .getAll()
      .then((list) => setTaskMasters(list))
      .catch(() => setTaskMasters([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const resetForm = () => {
    setFormName('');
    setFormColor('#3498DB');
    setFormSortOrder(0);
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleAdd = async () => {
    if (!formName.trim()) return;
    try {
      await taskMastersApi.create({
        name: formName.trim(),
        color: formColor,
        sort_order: formSortOrder,
      });
      resetForm();
      fetchAll();
    } catch {
      alert('作成に失敗しました');
    }
  };

  const startEdit = (tm: TaskMaster) => {
    setEditingId(tm.id);
    setFormName(tm.name);
    setFormColor(tm.color || '#3498DB');
    setFormSortOrder(tm.sort_order);
    setShowAddForm(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !formName.trim()) return;
    try {
      await taskMastersApi.update(editingId, {
        name: formName.trim(),
        color: formColor,
        sort_order: formSortOrder,
      });
      resetForm();
      fetchAll();
    } catch {
      alert('更新に失敗しました');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await taskMastersApi.toggle(id);
      fetchAll();
    } catch {
      alert('ステータス変更に失敗しました');
    }
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">読み込み中...</p>;
  }

  return (
    <SectionCard title="作業マスタ管理">
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={() => {
          resetForm();
          setShowAddForm(true);
        }}>追加</Button>
      </div>

      {showAddForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
          <h3 className="text-sm font-semibold mb-3">新規作業マスタ</h3>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-600 mb-1">名前</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-48"
                placeholder="作業名"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">色</label>
              <input
                type="color"
                value={formColor}
                onChange={(e) => setFormColor(e.target.value)}
                className="w-10 h-8 border border-gray-300 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">表示順</label>
              <input
                type="number"
                value={formSortOrder}
                onChange={(e) => setFormSortOrder(Number(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1.5 text-sm w-20"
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
              <th className="border border-gray-300 px-3 py-2 text-left">名前</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-16">色</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-20">表示順</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-20">状態</th>
              <th className="border border-gray-300 px-3 py-2 text-center w-32">操作</th>
            </tr>
          </thead>
          <tbody>
            {taskMasters.map((tm) => (
              <tr key={tm.id} className={tm.is_active ? '' : 'bg-gray-50 opacity-60'}>
                {editingId === tm.id ? (
                  <>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <input
                        type="color"
                        value={formColor}
                        onChange={(e) => setFormColor(e.target.value)}
                        className="w-8 h-6 border border-gray-300 rounded cursor-pointer"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <input
                        type="number"
                        value={formSortOrder}
                        onChange={(e) => setFormSortOrder(Number(e.target.value))}
                        className="border border-gray-300 rounded px-2 py-1 text-sm w-16"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      {tm.is_active ? '有効' : '無効'}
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
                      {tm.name}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      {tm.color && (
                        <span
                          className="inline-block w-5 h-5 rounded-full border border-gray-300"
                          style={{ backgroundColor: tm.color }}
                        />
                      )}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      {tm.sort_order}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <Badge variant={tm.is_active ? 'success' : 'secondary'} size="xs">{tm.is_active ? '有効' : '無効'}</Badge>
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="outline-primary" size="sm" onClick={() => startEdit(tm)}>編集</Button>
                        <button
                          onClick={() => handleToggle(tm.id)}
                          className={`text-xs ${
                            tm.is_active
                              ? 'text-orange-600 hover:underline'
                              : 'text-green-600 hover:underline'
                          }`}
                        >
                          {tm.is_active ? '無効化' : '有効化'}
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {taskMasters.length === 0 && (
        <p className="text-gray-400 text-sm py-8 text-center">
          作業マスタがありません
        </p>
      )}
    </SectionCard>
  );
}
