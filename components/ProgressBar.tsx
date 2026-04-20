'use client';

interface Props {
  pct: number; // 0-100
}

export default function ProgressBar({ pct }: Props) {
  return (
    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full bg-indigo-400 rounded-full transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
