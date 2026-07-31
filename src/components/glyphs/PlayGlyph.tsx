interface PlayGlyphProps {
  className?: string;
}

/** Simplified multicolor Google Play triangle. */
export function PlayGlyph({ className }: PlayGlyphProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#00D7FE" d="M4 2 13.2 12 4 22Z" />
      <path fill="#00F076" d="M4 2 16.6 9.4 13.2 12Z" />
      <path fill="#F63448" d="M4 22 16.6 14.6 13.2 12Z" />
      <path fill="#FFCE00" d="M16.6 9.4 19.9 11.3a.86.86 0 0 1 0 1.4L16.6 14.6 13.2 12Z" />
    </svg>
  );
}
