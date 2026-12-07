import { useCallback, useState } from 'react';

/**
 * How many columns of at least `minWidth` px (with `gap` px between them) fit in an element.
 * Returns a callback ref to put on that element; the count updates when it resizes.
 */
export function useColumnCount(minWidth: number, gap: number) {
  const [count, setCount] = useState(1);
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setCount(Math.max(1, Math.floor((entry.contentRect.width + gap) / (minWidth + gap))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [minWidth, gap]);
  return [ref, count] as const;
}
