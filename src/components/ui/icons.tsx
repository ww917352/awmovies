// 24px stroke icons in currentColor, SF Symbols-ish weight.
import type { ReactNode } from 'react';

function icon(path: ReactNode, strokeWidth = 1.7) {
  return function Icon({ className = 'w-6 h-6' }: { className?: string }) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {path}
      </svg>
    );
  };
}

export const PinTabIcon = icon(
  <>
    <path d="M9 3.5h6l-1 6 3.5 3.5h-11L10 9.5z" />
    <path d="M12 13v7.5" />
  </>
);
export const TrophyIcon = icon(
  <>
    <path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z" />
    <path d="M7.5 6H4.5a3 3 0 0 0 3.5 4M16.5 6h3a3 3 0 0 1-3.5 4" />
    <path d="M12 13.5V17M8.5 20h7l-.8-3h-5.4z" />
  </>
);
export const ListsIcon = icon(
  <>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1" fill="currentColor" />
    <circle cx="4.5" cy="12" r="1" fill="currentColor" />
    <circle cx="4.5" cy="18" r="1" fill="currentColor" />
  </>
);
export const FilmIcon = icon(
  <>
    <rect x="3.5" y="4" width="17" height="16" rx="2.5" />
    <path d="M7.5 4v16M16.5 4v16M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4" />
  </>
);
export const PersonIcon = icon(
  <>
    <circle cx="12" cy="8.5" r="3.8" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </>
);
export const SearchIcon = icon(
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 20 20" />
  </>,
  2
);
export const ChevronLeft = icon(<path d="M15 5l-7 7 7 7" />, 2.2);
export const ChevronRight = icon(<path d="M9 5l7 7-7 7" />, 2.2);
export const CheckIcon = icon(<path d="M5 12.5l4.5 4.5L19 7.5" />, 2.6);
export const XIcon = icon(<path d="M6 6l12 12M18 6L6 18" />, 2);

// James Bond's Walther PPK, as a filled silhouette: the trigger guard and the
// slide's serrations are cut out of the shape.
export function WaltherPpkIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" fillRule="evenodd" aria-hidden>
      <path d="M2.6 5.6h.5l.3-.8h.9l.2.8h13.1l.3-.7h1l.3.7h.5l.9-.9 1.2.5-.5 1.7.3 1.7 1.2.7-.2.7-1.9.1c-.2 1.3.1 2.5.6 3.8l1.5 4.6c.2.6-.1 1.1-.7 1.1h-5.9c-.5 0-.8-.3-1-.7l-1.6-4.3H11c-1.5 0-2.4-.9-2.5-2.4l-.1-1.6H3.1c-.6 0-1-.4-1-1V6.1c0-.3.2-.5.5-.5zM9.7 10.6l.1 1.5c0 .8.5 1.2 1.3 1.2h2l-.8-2.7h-.8c0 .7.2 1.2.6 1.7l-.7.3c-.5-.6-.7-1.2-.7-2zM16.1 6.5v2.3h.6V6.5zM17.3 6.5v2.3h.6V6.5zM18.5 6.5v2.3h.6V6.5zM3.4 8.5v.5h9.8v-.5z" />
    </svg>
  );
}
