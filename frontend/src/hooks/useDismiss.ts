import { useEffect, useRef, type KeyboardEvent } from 'react';

/**
 * Closes a popover when the user clicks outside it or presses Escape.
 * Put `ref` and `onKeyDown` on the element that wraps both the trigger and the popover.
 * Escape is handled on the element (not the document) so a popover nested inside
 * another one closes on its own, without closing its parent too.
 */
export function useDismiss<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onCloseRef.current();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (open && e.key === 'Escape') {
      e.stopPropagation();
      onCloseRef.current();
    }
  };

  return { ref, onKeyDown };
}
