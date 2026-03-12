import { useState, useEffect } from 'react';
import type { WorkEntry, TaskMaster } from '../../types';
import { hoursOptions } from '../../utils/effort';
import { formatTime } from '../../utils/date';
import * as taskMastersApi from '../../api/taskMasters';
import { Button, FormField } from '../atoms';

interface EntryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    task_master_id: string;
    effort: number;
    start_time?: string;
    memo?: string;
  }) => void;
  entry?: WorkEntry;
  date: string;
}

export default function EntryFormModal({
  isOpen,
  onClose,
  onSave,
  entry,
  date,
}: EntryFormModalProps) {
  const [taskMasters, setTaskMasters] = useState<TaskMaster[]>([]);
  const [taskMasterId, setTaskMasterId] = useState('');
  const [effort, setEffort] = useState(2);
  const [startTime, setStartTime] = useState('');
  const [memo, setMemo] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoadingTasks(true);
      taskMastersApi
        .getActive()
        .then((list) => {
          setTaskMasters(list);
          if (!entry && list.length > 0 && !taskMasterId) {
            setTaskMasterId(list[0].id);
          }
        })
        .catch(() => setTaskMasters([]))
        .finally(() => setLoadingTasks(false));
    }
  }, [isOpen]);

  useEffect(() => {
    if (entry) {
      setTaskMasterId(entry.task_master_id);
      setEffort(entry.effort);
      setStartTime(entry.start_time ? formatTime(entry.start_time) : '');
      setMemo(entry.memo || '');
    } else {
      setTaskMasterId('');
      setEffort(2);
      setStartTime('');
      setMemo('');
    }
  }, [entry, isOpen]);

  useEffect(() => {
    if (!entry && taskMasters.length > 0 && !taskMasterId) {
      setTaskMasterId(taskMasters[0].id);
    }
  }, [taskMasters, entry, taskMasterId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskMasterId) return;
    onSave({
      task_master_id: taskMasterId,
      effort,
      start_time: startTime || undefined,
      memo: memo || undefined,
    });
  };

  if (!isOpen) return null;

  const effortOptions = hoursOptions();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">
            {entry ? '作業を編集' : '作業を追加'} - {date}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {loadingTasks ? (
            <p className="text-gray-500 text-sm">読み込み中...</p>
          ) : (
            <>
              <FormField as="select" label="作業項目" value={taskMasterId} onChange={(e) => setTaskMasterId(e.target.value)} required>
                  {taskMasters.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {tm.name}
                    </option>
                  ))}
              </FormField>
              <FormField as="select" label="工数" value={effort} onChange={(e) => setEffort(Number(e.target.value))}>
                  {effortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
              </FormField>
              <FormField label="開始時刻（任意）" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              <FormField as="textarea" label="メモ" value={memo} onChange={(e) => setMemo(e.target.value)} rows={3} />
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>キャンセル</Button>
            <Button type="submit" disabled={loadingTasks || !taskMasterId}>保存</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
