import { useEffect, useRef, type KeyboardEvent } from 'react';

/**
 * Closes a popover when the user clicks outside it, tabs out of it, or presses Escape.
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
    // Keyboard users: tabbing to something outside closes it, so popovers don't pile up.
    const root = ref.current;
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      // Focus moving to something that *contains* the popover isn't leaving it: clicking plain
      // text inside a modal <dialog> briefly focuses the dialog itself, and closing then would
      // swallow the click (e.g. a click on an option's label).
      if (next && !root?.contains(next) && !next.contains(root)) onCloseRef.current();
    };
    document.addEventListener('pointerdown', onPointer);
    root?.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      root?.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (open && e.key === 'Escape') {
      e.stopPropagation();
      onCloseRef.current();
    }
  };

  return { ref, onKeyDown };
}
