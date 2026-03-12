import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import DailyInput from '../components/EntryInput/DailyInput';
import ViewTabs from '../components/Views/ViewTabs';
import InputCheckModal from '../components/InputCheckModal/InputCheckModal';
import { useInputCheck } from '../hooks/useInputCheck';
import { getToday } from '../utils/date';

export default function MainPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'input';
  const [date, setDate] = useState(getToday());
  const { days, acknowledge } = useInputCheck();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const unacked = days.filter((d) => !d.acknowledged);
    if (unacked.length > 0) {
      setShowModal(true);
    }
  }, [days]);

  const setTab = (t: string) => {
    setSearchParams({ tab: t });
  };

  return (
    <div>
      <div className="border-b border-gray-200 mb-4">
        <nav className="flex gap-1">
          {[
            { key: 'input', label: '入力' },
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

      {tab === 'input' && <DailyInput date={date} onDateChange={setDate} />}
      {tab !== 'input' && <ViewTabs activeTab={tab} date={date} />}

      {showModal && (
        <InputCheckModal
          days={days.filter((d) => !d.acknowledged)}
          onGoToInput={(d) => {
            setDate(d);
            setTab('input');
            setShowModal(false);
          }}
          onLater={() => setShowModal(false)}
          onAcknowledge={async (d) => {
            await acknowledge(d);
            const remaining = days.filter((x) => !x.acknowledged && x.date !== d);
            if (remaining.length === 0) setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
