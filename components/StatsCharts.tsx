'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';

// ── Types ────────────────────────────────────────────────────────────────────

interface DayStat { _id: string; count: number }
interface WeekStat { _id: { year: number; week: number }; count: number }
interface MonthStat { _id: string; count: number }
interface YearStat { _id: number; count: number }

export interface StatsChartsProps {
  byDay: DayStat[];
  byWeek: WeekStat[];
  byMonth: MonthStat[];
  byYear: YearStat[];
}

type ChartPoint = { label: string; count: number };

// ── ISO week helper ───────────────────────────────────────────────────────────

function getISOWeek(date: Date): { year: number; week: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { year: d.getUTCFullYear(), week };
}

// ── Data fillers (fill in 0 for missing periods) ──────────────────────────────

const TZ = 'Europe/Paris';

function localDateParts(d: Date) {
  // Returns { year, month1, day } in Europe/Paris timezone
  const parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: TZ,
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { year: get('year'), month: get('month'), day: get('day') };
}

function fillDays(data: DayStat[], days: number): ChartPoint[] {
  const map = new Map(data.map((d) => [d._id, d.count]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const { year, month, day } = localDateParts(d);
    const key = `${year}-${month}-${day}`;
    return {
      label: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: TZ }),
      count: map.get(key) ?? 0,
    };
  });
}

function fillWeeks(data: WeekStat[], weeks: number): ChartPoint[] {
  const map = new Map(data.map((d) => [`${d._id.year}-${d._id.week}`, d.count]));
  return Array.from({ length: weeks }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (weeks - 1 - i) * 7);
    const { year, week } = getISOWeek(d);
    return {
      label: `S.${week}`,
      count: map.get(`${year}-${week}`) ?? 0,
    };
  });
}

function fillMonths(data: MonthStat[], months: number): ChartPoint[] {
  const map = new Map(data.map((d) => [d._id, d.count]));
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
      count: map.get(key) ?? 0,
    };
  });
}

// ── Custom tooltip ────────────────────────────────────────────────────────────

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-gray-700">{label}</p>
      <p className="text-indigo-600 mt-0.5">
        {value} métaphore{value !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

// ── Single chart section ──────────────────────────────────────────────────────

function ChartSection({ title, data }: { title: string; data: ChartPoint[] }) {
  const hasData = data.some((d) => d.count > 0);
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-base font-semibold text-gray-700 mb-5">{title}</h3>

      {!hasData ? (
        <div className="h-45 flex items-center justify-center text-sm text-gray-300">
          Aucune donnée sur cette période
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              domain={[0, maxCount + 1]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#eef2ff' }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={36}>
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.count > 0 ? '#6366f1' : '#e5e7eb'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function StatsCharts({ byDay, byWeek, byMonth, byYear }: StatsChartsProps) {
  const dailyData = fillDays(byDay, 30);
  const weeklyData = fillWeeks(byWeek, 12);
  const monthlyData = fillMonths(byMonth, 12);
  const yearlyData: ChartPoint[] = byYear.map((d) => ({
    label: String(d._id),
    count: d.count,
  }));

  return (
    <div className="space-y-6">
      <ChartSection title="Par jour — 30 derniers jours" data={dailyData} />
      <ChartSection title="Par semaine — 12 dernières semaines" data={weeklyData} />
      <ChartSection title="Par mois — 12 derniers mois" data={monthlyData} />
      {yearlyData.length > 0 && (
        <ChartSection title="Par année — toutes périodes" data={yearlyData} />
      )}
    </div>
  );
}
