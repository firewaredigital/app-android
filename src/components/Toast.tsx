interface ToastProps {
  message: string | null;
}

/**
 * Polite live-region toast. The node stays mounted (empty) so screen
 * readers announce messages when they appear.
 */
export function Toast({ message }: ToastProps) {
  return (
    <div
      className={message ? 'toast toast--visible' : 'toast'}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
