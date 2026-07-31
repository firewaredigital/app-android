import { STRINGS } from '../config/defaults';

interface RedirectHintProps {
  remainingSeconds: number;
}

/** Countdown hint shown while the automatic redirect is armed. */
export function RedirectHint({ remainingSeconds }: RedirectHintProps) {
  return (
    <p id="redirect-hint" className="redirect-hint">
      {remainingSeconds > 0
        ? STRINGS.redirectingIn(remainingSeconds)
        : STRINGS.redirectingNow}
    </p>
  );
}
