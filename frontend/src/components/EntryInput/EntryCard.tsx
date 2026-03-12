import type { WorkEntry } from '../../types';
import { effortToHours } from '../../utils/effort';
import { getWeekdayColor } from '../../utils/colors';
import { formatTime } from '../../utils/date';
import { parseISO } from 'date-fns';

interface EntryCardProps {
  entry: WorkEntry;
  onEdit: () => void;
  onDelete: () => void;
}

export default function EntryCard({ entry, onEdit, onDelete }: EntryCardProps) {
  const borderColor =
    entry.task_master_color || getWeekdayColor(parseISO(entry.work_date));

  return (
    <div
      className="bg-white rounded-md shadow-sm p-3 flex items-center justify-between border-l-4"
      style={{ borderLeftColor: borderColor }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {entry.start_time && (
            <span className="text-xs text-gray-500 font-mono">{formatTime(entry.start_time!)}</span>
          )}
          <span className="font-medium text-gray-800 truncate">
            {entry.task_master_name || '(不明な作業)'}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-sm text-blue-600 font-medium">
            {effortToHours(entry.effort)}
          </span>
          {entry.memo && (
            <span className="text-xs text-gray-500 truncate">{entry.memo}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 ml-2 flex-shrink-0">
        <button
          onClick={onEdit}
          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
          title="編集"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          title="削除"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
