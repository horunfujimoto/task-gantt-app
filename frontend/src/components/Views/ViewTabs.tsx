import { useState } from 'react';
import TaskView from './TaskView/TaskView';
import DateView from './DateView/DateView';
import WeekView from './WeekView/WeekView';
import MonthView from './MonthView/MonthView';

const tabs = [
  { key: 'task', label: '作業ベース' },
  { key: 'date', label: '日付ベース' },
  { key: 'week', label: '週ベース' },
  { key: 'month', label: '月ベース' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

interface ViewTabsProps {
  activeTab?: string;
  date?: string;
  userId?: string;
}

export default function ViewTabs({ activeTab: externalTab }: ViewTabsProps = {}) {
  const [internalTab, setInternalTab] = useState<TabKey>('task');
  const activeTab = (externalTab as TabKey) || internalTab;
  const showTabs = !externalTab;

  return (
    <div>
      {showTabs && (
        <div className="border-b border-gray-200 mb-4">
          <nav className="flex gap-0 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setInternalTab(tab.key)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-[#28a0d9] text-[#28a0d9]'
                    : 'border-transparent text-gray-500 hover:text-gray-600 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {activeTab === 'task' && <TaskView />}
      {activeTab === 'date' && <DateView />}
      {activeTab === 'week' && <WeekView />}
      {activeTab === 'month' && <MonthView />}
    </div>
  );
}
