"use client";

import { useRef } from "react";
import { ArrowUp, Square } from "lucide-react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop?: () => void;
  busy: boolean;
  disabled?: boolean;
  placeholder?: string;
  large?: boolean;
};

export default function Composer({ value, onChange, onSend, onStop, busy, disabled, placeholder, large }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const ready = !busy && !disabled && Boolean(value.trim());

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!busy && value.trim()) onSend();
    }
  }

  return (
    <div
      className={`flex items-end gap-3 border border-white/10 bg-white/5 py-2 pl-5 pr-2 shadow-[0_20px_60px_-24px_rgba(56,189,248,0.35)] backdrop-blur transition focus-within:border-sky-300/40 ${
        large ? "rounded-[1.75rem]" : "rounded-full"
      }`}
    >
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={large ? 2 : 1}
        disabled={disabled}
        placeholder={placeholder}
        className={`max-h-48 flex-1 resize-none bg-transparent py-2 text-white placeholder:text-white/45 focus:outline-none disabled:opacity-50 ${
          large ? "min-h-[56px] text-sm sm:text-base" : "min-h-[40px] text-sm"
        }`}
        aria-label="Ask Mate"
      />
      {busy && onStop ? (
        <button
          type="button"
          onClick={onStop}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20"
          aria-label="Stop"
        >
          <Square className="h-4 w-4" aria-hidden />
        </button>
      ) : (
        <button
          type="button"
          onClick={onSend}
          disabled={!ready}
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition disabled:cursor-not-allowed ${
            ready ? "bg-sky-400 text-[#06213F] hover:bg-sky-300" : "bg-white/10 text-white/70"
          }`}
          aria-label="Ask AI"
          title="Ask AI"
        >
          <ArrowUp className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
