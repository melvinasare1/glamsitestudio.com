"use client";

import { useEffect, useRef } from "react";
import styles from "./salon.module.css";

/**
 * A native modal dialog: the browser moves focus in, keeps it there, makes the
 * page behind inert, closes on Escape and hands focus back afterwards.
 * Mounted only while it is open.
 */
export function Modal({
  labelledBy,
  onClose,
  kind,
  className = "",
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  kind: "drawer" | "viewer";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={`${styles.dialog} ${styles[kind]} ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
