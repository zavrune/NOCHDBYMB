"use client";

import type { ReactNode } from "react";

/** A form whose submit asks for confirmation first (used for destructive actions). */
export default function ConfirmForm({
  action,
  message,
  children,
  className = "",
}: {
  action: () => Promise<void>;
  message: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      className={className}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </form>
  );
}
