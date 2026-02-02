export function rafThrottle<T extends (...args: any[]) => void>(fn: T): T & { flush?: () => void } {
  let scheduled = false;
  let lastArgs: unknown[] | null = null;

  const wrapped = ((...args: unknown[]) => {
    lastArgs = args;
    if (scheduled) return;
    scheduled = true;

    requestAnimationFrame(() => {
      scheduled = false;
      if (!lastArgs) return;
      fn(...(lastArgs as Parameters<T>));
      lastArgs = null;
    });
  }) as T & { flush?: () => void };

  wrapped.flush = () => {
    if (!lastArgs) return;
    fn(...(lastArgs as Parameters<T>));
    lastArgs = null;
    scheduled = false;
  };

  return wrapped;
}
