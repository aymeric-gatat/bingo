import Link from 'next/link';
import { Sparkles, BarChart2, List, Grid2x2 } from 'lucide-react';

interface Props {
  currentPage: 'home' | 'stats' | 'bingo';
}

export default function NavBar({ currentPage }: Props) {
  return (
    <header className="bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-xl">
            <Sparkles size={20} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-base font-bold text-gray-900 leading-tight">Le Métaphoroscope</p>
            <p className="text-xs text-gray-400">Archivage des métaphores du patron</p>
          </div>
        </div>

        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentPage === 'home'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
            }`}
          >
            <List size={15} />
            Liste
          </Link>
          <Link
            href="/stats"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentPage === 'stats'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
            }`}
          >
            <BarChart2 size={15} />
            Statistiques
          </Link>
          <Link
            href="/bingo"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentPage === 'bingo'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
            }`}
          >
            <Grid2x2 size={15} />
            Bingo
          </Link>
        </nav>
      </div>
    </header>
  );
}
