import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './Button';
import styles from './Modal.module.css';

interface ModalProps {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Buttons for the bottom bar, e.g. Cancel / Save. */
  footer?: ReactNode;
}

/**
 * A centered dialog over a dimmed page. Uses the browser's <dialog>, which
 * handles Escape-to-close, keeping focus inside, and the backdrop for us.
 */
export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Start on the first field rather than the Close button.
      bodyRef.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose}
      // A click on the backdrop lands on the <dialog> itself; clicks inside land on children.
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && (
        <div className={styles.inner}>
          <header className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <IconButton icon="close" label="Close" onClick={onClose} />
          </header>
          <div className={styles.body} ref={bodyRef}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
