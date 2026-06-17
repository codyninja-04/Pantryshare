import type { FoodCategory } from '@/types';

interface CategoryMeta {
  label: string;
  /** Hex used for map pins and badges. Keep this in sync with tailwind.config.ts. */
  color: string;
  /** A light tint for badge backgrounds. */
  tint: string;
  emoji: string;
}

// One source of truth for how each category looks across pins, badges, and filters.
export const CATEGORIES: Record<FoodCategory, CategoryMeta> = {
  produce: { label: 'Produce', color: '#16a34a', tint: '#dcfce7', emoji: '🥦' },
  bakery: { label: 'Bakery', color: '#b45309', tint: '#fef3c7', emoji: '🍞' },
  dairy: { label: 'Dairy', color: '#0ea5e9', tint: '#e0f2fe', emoji: '🧀' },
  cooked_meal: { label: 'Cooked meal', color: '#f59e0b', tint: '#fef3c7', emoji: '🍲' },
  frozen: { label: 'Frozen', color: '#0891b2', tint: '#cffafe', emoji: '🧊' },
  pantry: { label: 'Pantry', color: '#7c3aed', tint: '#ede9fe', emoji: '🥫' },
  beverages: { label: 'Beverages', color: '#2563eb', tint: '#dbeafe', emoji: '🧃' },
  other: { label: 'Other', color: '#64748b', tint: '#f1f5f9', emoji: '📦' },
};

export const CATEGORY_ORDER: FoodCategory[] = [
  'produce',
  'bakery',
  'cooked_meal',
  'dairy',
  'frozen',
  'pantry',
  'beverages',
  'other',
];

export function categoryMeta(category: FoodCategory): CategoryMeta {
  return CATEGORIES[category] ?? CATEGORIES.other;
}
