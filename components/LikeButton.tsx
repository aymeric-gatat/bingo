'use client';

import { useState, useTransition } from 'react';
import { Heart } from 'lucide-react';
import { likeMetaphor } from '@/app/actions';

export default function LikeButton({ id, likes }: { id: string; likes: number }) {
  const [count, setCount] = useState(likes);
  const [liked, setLiked] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleLike() {
    if (liked) return;
    setCount((c) => c + 1);
    setLiked(true);
    startTransition(() => { likeMetaphor(id); });
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={liked || isPending}
      title={liked ? 'Déjà liké' : 'Liker cette analogie'}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition
        ${liked
          ? 'text-pink-500 bg-pink-50 cursor-default'
          : 'text-gray-300 hover:text-pink-500 hover:bg-pink-50 opacity-0 group-hover:opacity-100'
        }`}
    >
      <Heart size={13} className={liked ? 'fill-pink-500' : ''} />
      {count > 0 && <span>{count}</span>}
    </button>
  );
}
