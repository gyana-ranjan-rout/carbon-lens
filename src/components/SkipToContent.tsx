'use client';

/**
 * Skip to main content link for keyboard/screen reader users.
 * Appears only on focus (visually hidden otherwise).
 */
export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="
        sr-only focus:not-sr-only
        focus:fixed focus:top-4 focus:left-4 focus:z-[100]
        focus:px-4 focus:py-2 focus:rounded-xl
        focus:bg-aurora-green focus:text-forest-950
        focus:font-semibold focus:text-sm
        focus:outline-none focus:ring-2 focus:ring-white/50
        focus:shadow-lg
        transition-all
      "
    >
      Skip to main content
    </a>
  );
}
