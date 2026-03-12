import { useState, useEffect } from 'react';
import type { LeaveRecord } from '../../types';
import { Button, FormField } from '../atoms';

interface LeaveFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    leave_type: 'full_day' | 'hourly';
    hours: number;
    note?: string;
  }) => void;
  existing: LeaveRecord | null;
}

export default function LeaveFormModal({
  isOpen,
  onClose,
  onSave,
  existing,
}: LeaveFormModalProps) {
  const [leaveType, setLeaveType] = useState<'full_day' | 'hourly'>('full_day');
  const [hours, setHours] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (existing) {
      setLeaveType(existing.leave_type);
      setHours(existing.hours);
      setNote(existing.note || '');
    } else {
      setLeaveType('full_day');
      setHours(1);
      setNote('');
    }
  }, [existing, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      leave_type: leaveType,
      hours: leaveType === 'full_day' ? 8 : hours,
      note: note || undefined,
    });
  };

  if (!isOpen) return null;

  const hourOptions = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">休暇登録</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <FormField
            as="select"
            label="休暇種類"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value as 'full_day' | 'hourly')}
          >
            <option value="full_day">有給休暇（終日）</option>
            <option value="hourly">時間給</option>
          </FormField>

          {leaveType === 'hourly' && (
            <FormField
              as="select"
              label="休暇時間"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
            >
              {hourOptions.map((h) => (
                <option key={h} value={h}>
                  {h}時間
                </option>
              ))}
            </FormField>
          )}

          <FormField
            as="textarea"
            label="メモ（任意）"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>
              キャンセル
            </Button>
            <Button type="submit">保存</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
