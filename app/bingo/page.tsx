import { getMetaphors } from '@/app/actions';
import NavBar from '@/components/NavBar';
import BingoBoard from '@/components/BingoBoard';

export const dynamic = 'force-dynamic';

export default async function BingoPage() {
  const metaphors = await getMetaphors();
  const texts: string[] = metaphors.map((m: { text: string }) => m.text);

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar currentPage="bingo" />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <BingoBoard metaphors={texts} />
      </div>
    </main>
  );
}
