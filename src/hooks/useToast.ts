import { useCallback, useEffect, useRef, useState } from 'react';
import { TOAST_VISIBLE_MS } from '../config/defaults';

/**
 * Minimal toast state: showToast() displays a message and (re)starts the
 * auto-hide timer, so repeated clicks keep the toast visible.
 */
export function useToast(): {
  message: string | null;
  showToast: (message: string) => void;
} {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setMessage(null);
      timerRef.current = null;
    }, TOAST_VISIBLE_MS);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  return { message, showToast };
}
