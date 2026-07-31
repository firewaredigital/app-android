import { useEffect, useState } from 'react';

/**
 * Counts down and then navigates to the store URL with
 * window.location.replace() (replace keeps the back button usable).
 *
 * Returns the remaining whole seconds while active, or null when the
 * auto-redirect is disabled — the caller uses that to render the hint.
 */
export function useAutoRedirect(
  url: string,
  enabled: boolean,
  delaySeconds: number,
): number | null {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    Math.max(0, Math.ceil(delaySeconds)),
  );

  useEffect(() => {
    if (!enabled || url === '') {
      return;
    }
    const deadline = Date.now() + delaySeconds * 1000;
    let finished = false;

    const check = () => {
      if (finished) {
        return;
      }
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        finished = true;
        setRemainingSeconds(0);
        window.clearInterval(intervalId);
        window.location.replace(url);
        return;
      }
      setRemainingSeconds(Math.ceil(remainingMs / 1000));
    };

    const intervalId = window.setInterval(check, 200);
    check();

    return () => {
      finished = true;
      window.clearInterval(intervalId);
    };
  }, [url, enabled, delaySeconds]);

  return enabled && url !== '' ? remainingSeconds : null;
}
