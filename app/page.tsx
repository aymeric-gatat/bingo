import { Trash2, Quote, Repeat2 } from 'lucide-react';
import { getMetaphors, deleteMetaphor } from '@/app/actions';
import MetaphorForm from '@/components/MetaphorForm';
import NavBar from '@/components/NavBar';

interface Metaphor {
  _id: string;
  text: string;
  count: number;
  occurrences: string[]; // ISO date strings, one per occurrence
  createdAt: string;
}

export const dynamic = 'force-dynamic';

export default async function Home() {
  const metaphors: Metaphor[] = await getMetaphors();
  const uniqueCount = metaphors.length;
  const totalOccurrences = metaphors.reduce((sum, m) => sum + (m.count ?? 1), 0);

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar currentPage="home" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Counter Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
          <div className="shrink-0 w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center">
            <span className="text-4xl font-extrabold text-indigo-600">{uniqueCount}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-2xl font-bold text-gray-800">
              {uniqueCount === 0
                ? 'Aucune métaphore'
                : uniqueCount === 1
                ? '1 métaphore unique'
                : `${uniqueCount} métaphores uniques`}
            </p>
            {totalOccurrences > uniqueCount && (
              <p className="text-sm text-indigo-500 font-medium mt-0.5 flex items-center gap-1.5">
                <Repeat2 size={14} />
                {totalOccurrences} occurrences au total
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1">
              {uniqueCount === 0
                ? "Le patron n'a encore rien dit d'intéressant."
                : uniqueCount < 5
                ? "Le patron commence à s'échauffer."
                : uniqueCount < 20
                ? 'Le patron est en pleine forme créative.'
                : "Le patron est un véritable poète de l'entreprise."}
            </p>
          </div>
        </div>

        {/* Add Form */}
        <MetaphorForm />

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-700">Toutes les métaphores</h2>
            {uniqueCount > 0 && (
              <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full">
                {uniqueCount} entrée{uniqueCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {uniqueCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Quote size={40} className="mb-3 opacity-30" />
              <p className="text-sm">Aucune métaphore pour l&apos;instant.</p>
              <p className="text-xs mt-1">Ajoutez la première ci-dessus !</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-3 font-medium text-gray-500 w-8">#</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Métaphore</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-500 whitespace-nowrap w-20">
                      Fois dite
                    </th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500 whitespace-nowrap">
                      Dernière fois
                    </th>
                    <th className="px-6 py-3 font-medium text-gray-500 w-12" aria-label="Actions"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {metaphors.map((m, index) => {
                    const times = m.count ?? 1;
                    return (
                      <tr key={m._id} className="hover:bg-gray-50/60 transition-colors group">
                        <td className="px-6 py-4 text-gray-300 font-mono text-xs">
                          {String(uniqueCount - index).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-4 text-gray-800 font-medium leading-snug">
                          <span className="text-indigo-300 mr-1.5">&quot;</span>
                          {m.text}
                          <span className="text-indigo-300 ml-1.5">&quot;</span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={`inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-full text-xs font-semibold ${
                              times >= 5
                                ? 'bg-red-100 text-red-700'
                                : times >= 3
                                ? 'bg-amber-100 text-amber-700'
                                : times >= 2
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            ×{times}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400 whitespace-nowrap text-xs">
                          {new Date(
                            m.occurrences?.length
                              ? m.occurrences[m.occurrences.length - 1]
                              : m.createdAt
                          ).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <form
                            action={async () => {
                              'use server';
                              await deleteMetaphor(m._id);
                            }}
                          >
                            <button
                              type="submit"
                              title="Supprimer"
                              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 size={15} />
                            </button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-300 pb-4">
          Le Métaphoroscope — conservons la poésie involontaire du management.
        </p>
      </div>
    </main>
  );
}
