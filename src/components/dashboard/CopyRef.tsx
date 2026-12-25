"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyRef({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked by the browser: the reference stays selectable.
        }
      }}
      className="rounded p-1 text-ink-dim transition hover:text-cyan"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}
