'use client';

import { CATEGORIES, CATEGORY_ORDER } from '@/lib/categories';
import type { FoodCategory } from '@/types';

const RADII = [1, 2, 5, 10];

export function MapFilters({
  selected,
  onToggleCategory,
  radiusKm,
  onRadiusChange,
}: {
  selected: FoodCategory[];
  onToggleCategory: (category: FoodCategory) => void;
  radiusKm: number;
  onRadiusChange: (km: number) => void;
}) {
  return (
    <div className="pointer-events-auto rounded-2xl bg-white/95 p-3 shadow-lg ring-1 ring-slate-200 backdrop-blur">
      <div className="mb-2 flex items-center gap-2 overflow-x-auto pb-1">
        {RADII.map((km) => (
          <button
            key={km}
            type="button"
            onClick={() => onRadiusChange(km)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
              radiusKm === km
                ? 'bg-green-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {km}km
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto">
        {CATEGORY_ORDER.map((category) => {
          const meta = CATEGORIES[category];
          const active = selected.includes(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => onToggleCategory(category)}
              aria-pressed={active}
              className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition"
              style={{
                backgroundColor: active ? meta.color : meta.tint,
                color: active ? '#fff' : meta.color,
              }}
            >
              {meta.emoji} {meta.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
