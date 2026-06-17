import { categoryMeta } from '@/lib/categories';
import type { Listing } from '@/types';

/**
 * Builds the DOM element Mapbox uses for a marker. We render markers
 * imperatively rather than through React because mapbox-gl owns the canvas,
 * but the colour still comes from the one category palette.
 */
export function createPinElement(listing: Listing, onClick: () => void): HTMLElement {
  const meta = categoryMeta(listing.category);

  const el = document.createElement('button');
  el.type = 'button';
  el.setAttribute('aria-label', `${meta.label}: ${listing.title}`);
  el.className =
    'flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-base shadow-md ring-2 ring-white transition-transform hover:scale-110 focus:outline-none focus:ring-green-500';
  el.style.backgroundColor = meta.color;
  el.style.cursor = 'pointer';
  el.textContent = meta.emoji;

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick();
  });

  return el;
}
