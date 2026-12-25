"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp, FileText, Paperclip, Square, X } from "lucide-react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop?: () => void;
  busy: boolean;
  disabled?: boolean;
  placeholder?: string;
  large?: boolean;
  file: File | null;
  onFile: (file: File | null) => void;
};

const ACCEPT = ".xlsx,.csv,.pdf,.docx,.txt,image/jpeg,image/png,image/webp";

export default function Composer({ value, onChange, onSend, onStop, busy, disabled, placeholder, large, file, onFile }: Props) {
  const t = useTranslations("mateWorkspace");
  const ref = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const ready = !busy && !disabled && (Boolean(value.trim()) || file !== null);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (ready) onSend();
    }
  }

  return (
    <div
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        const dropped = e.dataTransfer.files[0];
        if (!dropped) return;
        e.preventDefault();
        setDragging(false);
        if (!busy && !disabled) onFile(dropped);
      }}
      className={`border bg-white/5 py-2 pl-2 pr-2 shadow-[0_20px_60px_-24px_rgba(56,189,248,0.35)] backdrop-blur transition focus-within:border-sky-300/40 ${
        dragging ? "border-sky-300 bg-sky-400/10" : "border-white/10"
      } rounded-[1.75rem]`}
    >
      {file && (
        <div className="mb-1 ml-1 mt-0.5 inline-flex max-w-[calc(100%-0.5rem)] items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 py-1 pl-3 pr-1 text-xs font-medium text-sky-100">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            onClick={() => onFile(null)}
            disabled={busy}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label={t("removeFile", { name: file.name })}
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2">
      <input
        ref={picker}
        type="file"
        accept={ACCEPT}
        className="hidden"
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          // Allow choosing the same file again after removing it.
          e.target.value = "";
          if (picked) onFile(picked);
        }}
      />
      <button
        type="button"
        onClick={() => picker.current?.click()}
        disabled={busy || disabled}
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={t("attach")}
        title={t("attach")}
      >
        <Paperclip className="h-5 w-5" aria-hidden />
      </button>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={large ? 2 : 1}
        disabled={disabled}
        placeholder={placeholder}
        className={`max-h-48 min-w-0 flex-1 resize-none bg-transparent py-2 text-white placeholder:text-white/45 focus:outline-none disabled:opacity-50 ${
          large ? "min-h-[56px] text-sm sm:text-base" : "min-h-[40px] text-sm"
        }`}
        aria-label={t("ask")}
      />
      {busy && onStop ? (
        <button
          type="button"
          onClick={onStop}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20"
          aria-label={t("stop")}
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
          aria-label={t("ask")}
          title={t("ask")}
        >
          <ArrowUp className="h-4 w-4" aria-hidden />
        </button>
      )}
      </div>
    </div>
  );
}
