import { useState, useEffect, useCallback } from 'react';
import type { WorkEntry, LeaveRecord } from '../../types';
import { useEntries } from '../../hooks/useEntries';
import { effortToHours } from '../../utils/effort';
import * as entriesApi from '../../api/entries';
import * as leavesApi from '../../api/leaves';
import DateSelector from '../common/DateSelector';
import EntryCard from './EntryCard';
import EntryFormModal from './EntryFormModal';
import LeaveFormModal from './LeaveFormModal';
import { Button } from '../atoms';

interface DailyInputProps {
  date: string;
  onDateChange: (date: string) => void;
}

export default function DailyInput({ date, onDateChange }: DailyInputProps) {
  const { entries, loading, refresh, totalEffort } = useEntries(date);
  const [modalOpen, setModalOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkEntry | undefined>(undefined);
  const [leaveRecord, setLeaveRecord] = useState<LeaveRecord | null>(null);

  const fetchLeave = useCallback(() => {
    leavesApi
      .getByDateRange(date, date)
      .then((records) => setLeaveRecord(records.length > 0 ? records[0] : null))
      .catch(() => setLeaveRecord(null));
  }, [date]);

  useEffect(() => {
    fetchLeave();
  }, [fetchLeave]);

  const handleAdd = () => {
    setEditingEntry(undefined);
    setModalOpen(true);
  };

  const handleEdit = (entry: WorkEntry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('この作業を削除しますか？')) return;
    try {
      await entriesApi.del(id);
      refresh();
    } catch {
      alert('削除に失敗しました');
    }
  };

  const handleSave = async (data: {
    task_master_id: string;
    effort: number;
    start_time?: string;
    memo?: string;
  }) => {
    try {
      if (editingEntry) {
        await entriesApi.update(editingEntry.id, data);
      } else {
        await entriesApi.create({ ...data, work_date: date });
      }
      setModalOpen(false);
      refresh();
    } catch {
      alert('保存に失敗しました');
    }
  };

  const handleSaveLeave = async (data: {
    leave_type: 'full_day' | 'hourly';
    hours: number;
    note?: string;
  }) => {
    try {
      await leavesApi.upsert({ ...data, leave_date: date });
      setLeaveModalOpen(false);
      fetchLeave();
    } catch {
      alert('保存に失敗しました');
    }
  };

  const handleDeleteLeave = async () => {
    if (!confirm('休暇登録を削除しますか？')) return;
    try {
      await leavesApi.del(date);
      setLeaveRecord(null);
    } catch {
      alert('削除に失敗しました');
    }
  };

  const isEnough = totalEffort >= 16;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <DateSelector value={date} onChange={onDateChange} />
        <div className="flex items-center gap-2">
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => setLeaveModalOpen(true)}
          >
            {leaveRecord ? '休暇編集' : '休暇登録'}
          </Button>
          <Button className="w-9 h-9 !rounded-full !p-0 text-xl leading-none" onClick={handleAdd} title="作業を追加">+</Button>
        </div>
      </div>

      {leaveRecord && (
        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-md flex items-center justify-between">
          <div className="text-sm">
            <span className="font-medium text-blue-700">
              {leaveRecord.leave_type === 'full_day' ? '有給休暇（終日）' : `時間給（${leaveRecord.hours}h）`}
            </span>
            {leaveRecord.note && (
              <span className="ml-2 text-gray-500">{leaveRecord.note}</span>
            )}
          </div>
          <Button variant="error" size="sm" onClick={handleDeleteLeave}>取消</Button>
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 text-sm py-8 text-center">読み込み中...</p>
      ) : entries.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">
          この日の作業はまだ登録されていません
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onEdit={() => handleEdit(entry)}
              onDelete={() => handleDelete(entry.id)}
            />
          ))}
        </div>
      )}

      <div
        className={`mt-4 p-3 rounded-md flex items-center justify-between ${
          isEnough ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}
      >
        <span className="text-sm font-medium text-gray-700">日計</span>
        <div className="flex items-center gap-2">
          <span className={`font-bold ${isEnough ? 'text-green-700' : 'text-red-700'}`}>
            {effortToHours(totalEffort)}
          </span>
          {isEnough ? (
            <span className="text-green-600 text-lg">&#10003;</span>
          ) : (
            <span className="text-red-600 text-lg">&#9888;</span>
          )}
        </div>
      </div>

      <EntryFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        entry={editingEntry}
        date={date}
      />

      <LeaveFormModal
        isOpen={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        onSave={handleSaveLeave}
        existing={leaveRecord}
      />
    </div>
  );
}
