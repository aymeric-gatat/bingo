import { Clock, CalendarDays, Calendar, TrendingUp, Repeat2 } from 'lucide-react';
import { getStats } from '@/app/actions';
import NavBar from '@/components/NavBar';
import StatsCharts from '@/components/StatsCharts';
import ProgressBar from '@/components/ProgressBar';

export const dynamic = 'force-dynamic';

interface TopMetaphor {
  _id: string;
  text: string;
  count: number;
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  accent: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3">
      <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${accent}`}>
        <Icon size={17} />
      </div>
      <div>
        <p className="text-3xl font-extrabold text-gray-900 leading-none">{value}</p>
        <p className="text-sm text-gray-400 mt-1.5">{label}</p>
      </div>
    </div>
  );
}

function TopMetaphors({ metaphors }: { metaphors: TopMetaphor[] }) {
  if (metaphors.length === 0) return null;

  const max = metaphors[0].count;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-2 mb-5">
        <Repeat2 size={17} className="text-indigo-500" />
        <h3 className="text-base font-semibold text-gray-700">Métaphores les plus répétées</h3>
      </div>
      <ol className="space-y-3">
        {metaphors.map((m, i) => {
          const pct = Math.round((m.count / max) * 100);
          return (
            <li key={m._id} className="flex items-center gap-3">
              <span className="shrink-0 w-5 text-xs font-mono text-gray-300 text-right">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1 gap-2">
                  <span className="text-sm text-gray-700 font-medium truncate">{m.text}</span>
                  <span
                    className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                      m.count >= 5
                        ? 'bg-red-100 text-red-700'
                        : m.count >= 3
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    ×{m.count}
                  </span>
                </div>
                <ProgressBar pct={pct} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default async function StatsPage() {
  const stats = await getStats();
  const { summary, byDay, byWeek, byMonth, byYear, totalOccurrences, topMetaphors } = stats;

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar currentPage="stats" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Page title */}
        <div>
          <h2 className="text-xl font-bold text-gray-800">Statistiques</h2>
          <p className="text-sm text-gray-400 mt-1">
            Vue d&apos;ensemble de la production métaphorique du patron
          </p>
        </div>

        {/* Summary cards — occurrences, not unique counts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <SummaryCard
            label="Aujourd'hui"
            value={summary.today}
            icon={Clock}
            accent="bg-indigo-50 text-indigo-600"
          />
          <SummaryCard
            label="Cette semaine"
            value={summary.thisWeek}
            icon={CalendarDays}
            accent="bg-violet-50 text-violet-600"
          />
          <SummaryCard
            label="Ce mois"
            value={summary.thisMonth}
            icon={Calendar}
            accent="bg-blue-50 text-blue-600"
          />
          <SummaryCard
            label="Cette année"
            value={summary.thisYear}
            icon={TrendingUp}
            accent="bg-emerald-50 text-emerald-600"
          />
        </div>

        {/* Total occurrences banner — shown only when there are repeats */}
        {totalOccurrences > 0 && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-6 py-4 flex items-center gap-3">
            <Repeat2 size={20} className="text-indigo-500 shrink-0" />
            <p className="text-sm text-indigo-700">
              Le patron a dit ses métaphores{' '}
              <span className="font-bold text-indigo-900">{totalOccurrences} fois</span> au total
              depuis le début.
            </p>
          </div>
        )}

        {/* Top metaphors list */}
        <TopMetaphors metaphors={topMetaphors} />

        {/* Charts */}
        <StatsCharts
          byDay={byDay}
          byWeek={byWeek}
          byMonth={byMonth}
          byYear={byYear}
        />

        <p className="text-center text-xs text-gray-300 pb-4">
          Le Métaphoroscope — conservons la poésie involontaire du management.
        </p>
      </div>
    </main>
  );
}
