import { categoryMeta } from '@/lib/categories';
import type { FoodCategory } from '@/types';

export function CategoryBadge({
  category,
  size = 'md',
}: {
  category: FoodCategory;
  size?: 'sm' | 'md';
}) {
  const meta = categoryMeta(category);
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: meta.tint, color: meta.color }}
    >
      <span aria-hidden>{meta.emoji}</span>
      {meta.label}
    </span>
  );
}
