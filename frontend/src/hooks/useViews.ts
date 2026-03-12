import { useState, useEffect } from 'react';
import type { TaskViewData, DateViewData, WeekViewData, MonthViewData } from '../types';
import * as viewsApi from '../api/views';

export function useTaskView(month: string) {
  const [data, setData] = useState<TaskViewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!month) return;
    setLoading(true);
    viewsApi
      .byTask(month)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [month]);

  return { data, loading };
}

export function useDateView(date: string) {
  const [data, setData] = useState<DateViewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!date) return;
    setLoading(true);
    viewsApi
      .byDate(date)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [date]);

  return { data, loading };
}

export function useWeekView(week: string) {
  const [data, setData] = useState<WeekViewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!week) return;
    setLoading(true);
    viewsApi
      .byWeek(week)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [week]);

  return { data, loading };
}

export function useMonthView(month: string) {
  const [data, setData] = useState<MonthViewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!month) return;
    setLoading(true);
    viewsApi
      .byMonth(month)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [month]);

  return { data, loading };
}
