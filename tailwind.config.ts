import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Category palette, kept in sync with lib/categories.ts
        produce: '#16a34a',
        bakery: '#b45309',
        pantry: '#7c3aed',
        dairy: '#0ea5e9',
        cooked: '#f59e0b',
        frozen: '#0891b2',
        beverages: '#2563eb',
        other: '#64748b',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
