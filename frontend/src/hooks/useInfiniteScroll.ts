import { useCallback, useEffect, useRef } from 'react';

/**
 * Calls `onReachEnd` when an invisible marker at the bottom of a list scrolls into view.
 *
 *   const bottomRef = useInfiniteScroll(loadMore, items.length);
 *   <div style={{ overflowY: 'auto', maxHeight: 400 }}>
 *     {rows}
 *     <div ref={bottomRef} />
 *   </div>
 *
 * Returns a callback ref, so it works even if the marker only appears later
 * (e.g. after a "Loading…" state).
 *
 * `itemCount` re-checks the marker after each batch: if the list is still too
 * short to fill its box, the marker stays visible and the next batch loads too.
 */
export function useInfiniteScroll(onReachEnd: () => void, itemCount: number) {
  // Keep the latest callback without re-creating the observer on every render.
  const callbackRef = useRef(onReachEnd);
  useEffect(() => {
    callbackRef.current = onReachEnd;
  });

  return useCallback((marker: HTMLElement | null) => {
    if (!marker) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) callbackRef.current();
      },
      { rootMargin: '200px' }, // start loading a little before the very bottom
    );
    observer.observe(marker);
    return () => observer.disconnect(); // React 19 runs this when the marker is removed
    // A new itemCount gives a new ref callback, so React re-attaches it and the
    // fresh observer reports whether the marker is (still) visible.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCount]);
}
