'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';

const GRID_SIZE = 5;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE; // 25
const FREE_INDEX = 12; // center cell

const WINNING_LINES: number[][] = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildBoard(metaphors: string[]): string[] {
  const board: string[] = Array(TOTAL_CELLS).fill('');
  board[FREE_INDEX] = 'FREE';

  let pool: string[] = [];
  if (metaphors.length === 0) {
    pool = Array.from({ length: 24 }, (_, i) => `Analogie ${i + 1}`);
  } else {
    while (pool.length < 24) pool.push(...metaphors);
    pool = shuffle(pool.slice(0, 24));
  }

  let pi = 0;
  for (let i = 0; i < TOTAL_CELLS; i++) {
    if (i !== FREE_INDEX) board[i] = pool[pi++];
  }
  return board;
}

function emptyChecked(): boolean[] {
  const c = Array(TOTAL_CELLS).fill(false);
  c[FREE_INDEX] = true;
  return c;
}

interface Props {
  metaphors: string[];
}

export default function BingoBoard({ metaphors }: Props) {
  const [board, setBoard] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedBoard = localStorage.getItem('bingo_board');
    const savedChecked = localStorage.getItem('bingo_checked');
    if (savedBoard && savedChecked) {
      setBoard(JSON.parse(savedBoard));
      setChecked(JSON.parse(savedChecked));
    } else {
      const b = buildBoard(metaphors);
      setBoard(b);
      setChecked(emptyChecked());
    }
    setMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mounted || board.length === 0) return;
    localStorage.setItem('bingo_board', JSON.stringify(board));
    localStorage.setItem('bingo_checked', JSON.stringify(checked));
  }, [board, checked, mounted]);

  const { winLines, winCells } = useMemo(() => {
    if (checked.length === 0) return { winLines: [] as number[][], winCells: new Set<number>() };
    const winLines = WINNING_LINES.filter((line) => line.every((i) => checked[i]));
    return { winLines, winCells: new Set(winLines.flat()) };
  }, [checked]);

  const toggleCell = useCallback((index: number) => {
    if (index === FREE_INDEX) return;
    setChecked((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

  const newGame = useCallback(() => {
    const b = buildBoard(metaphors);
    setBoard(b);
    setChecked(emptyChecked());
  }, [metaphors]);

  const checkedCount = checked.filter(Boolean).length - 1; // exclude FREE

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Bingo des analogies</h2>
          <p className="text-sm text-gray-400 mt-1">
            Cochez une case quand le patron dit l'analogie !
          </p>
        </div>
        <button
          type="button"
          onClick={newGame}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition shadow-sm"
        >
          <RefreshCw size={15} />
          Nouvelle partie
        </button>
      </div>

      {winLines.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 flex items-center gap-3">
          <Trophy size={20} className="text-amber-500 shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            BINGO&nbsp;!&nbsp;
            {winLines.length} ligne{winLines.length > 1 ? 's' : ''} complète
            {winLines.length > 1 ? 's' : ''}&nbsp;— le patron est démasqué&nbsp;!
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <div className="grid grid-cols-5 gap-2">
          {board.map((text, i) => {
            const isFree = i === FREE_INDEX;
            const isChecked = checked[i];
            const isWinning = winCells.has(i);

            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleCell(i)}
                disabled={isFree}
                title={isFree ? undefined : text}
                className={[
                  'aspect-square flex items-center justify-center p-1.5 rounded-xl text-center',
                  'text-[0.6rem] sm:text-xs font-medium leading-tight transition-all select-none overflow-hidden',
                  isFree
                    ? 'bg-indigo-600 text-white cursor-default'
                    : isWinning
                    ? 'bg-amber-400 text-white shadow-md scale-[1.04]'
                    : isChecked
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-gray-50 text-gray-700 hover:bg-indigo-50 hover:border-indigo-200 border border-gray-100 cursor-pointer',
                ].join(' ')}
              >
                <span className="line-clamp-4 w-full">
                  {isFree ? '⭐ FREE' : text}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400">
        {checkedCount} / {TOTAL_CELLS - 1} cases cochées
      </p>
    </div>
  );
}
