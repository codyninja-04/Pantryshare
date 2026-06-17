import { categoryMeta } from '@/lib/categories';
import { formatDistance } from '@/lib/distance';
import { timeLeftLabel } from '@/lib/expiry';
import type { ListingWithDistance } from '@/types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Quick preview shown when a pin is tapped. Returns an HTML string for the
 * Mapbox popup. The whole card links through to the full listing page.
 */
export function popupHtml(listing: ListingWithDistance): string {
  const meta = categoryMeta(listing.category);
  const title = escapeHtml(listing.title);
  const quantity = listing.quantity_label ? escapeHtml(listing.quantity_label) : '';
  const photo = listing.photo_url
    ? `<img src="${escapeHtml(listing.photo_url)}" alt="" class="h-28 w-full object-cover" />`
    : `<div class="flex h-28 w-full items-center justify-center text-3xl" style="background:${meta.tint}">${meta.emoji}</div>`;

  return `
    <a href="/listing/${listing.id}" class="block w-56 text-left no-underline">
      ${photo}
      <div class="p-3">
        <div class="flex items-center gap-1 text-xs font-medium" style="color:${meta.color}">
          <span>${meta.emoji}</span><span>${escapeHtml(meta.label)}</span>
        </div>
        <h3 class="mt-1 text-sm font-semibold text-slate-900">${title}</h3>
        ${quantity ? `<p class="text-xs text-slate-500">${quantity}</p>` : ''}
        <div class="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>${formatDistance(listing.distanceKm)}</span>
          <span>${escapeHtml(timeLeftLabel(listing.pickup_window_end))}</span>
        </div>
      </div>
    </a>
  `;
}
