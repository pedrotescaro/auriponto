export type PeriodKey = 'week' | 'month' | 'quarter' | 'year';

// Local calendar days keep a session in the same bucket as its displayed date.
export function sessionSeries(dates: string[], period: PeriodKey, today = new Date()) {
  const days = { week: 7, month: 30, quarter: 90, year: 365 }[period];
  const count = period === 'week' ? 7 : 6;
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const first = day(today) - days + 1;
  const buckets = Array.from({ length: count }, (_, i) => {
    const end = new Date((first + Math.ceil((i + 1) * days / count) - 1) * 86400000);
    return { label: end.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' }), value: 0 };
  });
  for (const date of dates) {
    const index = Math.floor((day(new Date(date)) - first) * count / days);
    if (buckets[index]) buckets[index].value++;
  }
  return buckets;
}
