import { useState } from 'react';
import { AndroidGlyph } from './glyphs/AndroidGlyph';

/**
 * App-icon hero inside a brand squircle. If the real icon image is missing
 * or fails to load (e.g. a partial deploy), the Android glyph takes over on
 * the purple gradient — the page never shows a broken image.
 */
export function HeroIcon() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="icon-badge" aria-hidden="true">
      {imageFailed ? (
        <AndroidGlyph className="icon-badge__glyph" fill="#ffffff" />
      ) : (
        <img
          className="icon-badge__img"
          src="./app-icon.jpg"
          alt=""
          width={320}
          height={320}
          decoding="async"
          fetchPriority="high"
          onError={() => setImageFailed(true)}
        />
      )}
    </div>
  );
}
