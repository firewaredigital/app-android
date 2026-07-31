import type { MouseEvent } from 'react';
import type { PageState } from '../App';
import { PlayGlyph } from './glyphs/PlayGlyph';

interface StoreCtaProps {
  state: PageState;
  storeUrl: string;
  onPendingClick: () => void;
  describedBy?: string;
}

/**
 * Store-badge-styled CTA. In "live" mode it is a plain anchor to the store
 * page; in "pending" mode the navigation is prevented and the caller shows
 * the coming-soon toast instead.
 */
export function StoreCta({ state, storeUrl, onPendingClick, describedBy }: StoreCtaProps) {
  const live = state === 'live';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!live) {
      event.preventDefault();
      onPendingClick();
    }
  };

  return (
    <a
      id="store-cta"
      className="cta"
      href={live ? storeUrl : '#'}
      rel="noopener"
      onClick={handleClick}
      aria-describedby={describedBy}
    >
      <PlayGlyph className="cta__glyph" />
      <span className="cta__label">
        <span className="cta__eyebrow">Baixar no</span>
        <span className="cta__store">Google Play</span>
      </span>
    </a>
  );
}
