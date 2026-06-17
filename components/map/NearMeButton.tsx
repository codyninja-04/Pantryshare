'use client';

export function NearMeButton({
  onClick,
  locating,
}: {
  onClick: () => void;
  locating: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locating}
      aria-label="Recentre on my location"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg ring-1 ring-slate-200 transition hover:text-green-600 disabled:opacity-60"
    >
      {locating ? (
        <svg className="h-5 w-5 animate-spin text-green-600" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-20" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      )}
    </button>
  );
}
