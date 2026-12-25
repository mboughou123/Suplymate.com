"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Msg = { role: "user" | "assistant"; content: string };

const PATH =
  /(\/(?:suppliers|products|materials|pricing|ai-assistant|supplier-verification-policy|faq|contact|early-access)\b)/g;

/** Renders site paths in a reply ("/pricing") as links. */
function Reply({ text }: { text: string }) {
  const parts = text.split(PATH);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Link key={i} href={part} className="font-medium text-cyan underline underline-offset-2">
            {part}
          </Link>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** "Ask Suplymate": floating help chat that answers questions about Suplymate. */
export default function SiteAssistantWidget() {
  const t = useTranslations("siteAssistant");
  const suggestions = t.raw("suggestions") as string[];
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // On phones focusing would open the keyboard over the suggestions.
    if (matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    const history = msgs;
    setMsgs([...history, { role: "user", content: message }]);
    setDraft("");
    setBusy(true);
    try {
      const res = await fetch("/api/site-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      setMsgs((m) => [...m, { role: "assistant", content: data.reply ?? data.error ?? t("error") }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: t("error") }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label={t("title")}
          className="flex h-[min(560px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[#CFE2F2] bg-[#F6FAFD] shadow-[0_30px_80px_-24px_rgba(13,51,73,0.45)] motion-safe:animate-fade-up"
        >
          <div className="flex items-center gap-3 bg-[radial-gradient(140%_160%_at_0%_0%,#164B6B_0%,#0D3349_70%)] px-4 py-3.5 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/video/mate/mate-sphere-poster.webp" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t("title")}</p>
              <p className="truncate text-xs text-white/70">{t("subtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("close")}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm" aria-live="polite">
            <p className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-ink shadow-sm ring-1 ring-[#DCEAF6]">{t("hello")}</p>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-[#BFDDF0] bg-white px-3 py-2.5 text-xs font-medium text-cyan transition sm:py-1.5 hover:border-cyan hover:bg-[#EBF3FB]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[88%] rounded-2xl rounded-br-md bg-navy px-3.5 py-2.5 text-white">{m.content}</p>
                </div>
              ) : (
                <p key={i} className="max-w-[88%] whitespace-pre-line rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-ink shadow-sm ring-1 ring-[#DCEAF6]">
                  <Reply text={m.content} />
                </p>
              ),
            )}
            {busy && (
              <span className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 ring-1 ring-[#DCEAF6]" aria-label={t("thinking")}>
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" style={{ animationDelay: `${d}ms` }} />
                ))}
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="border-t border-[#DCEAF6] bg-white px-3 pb-3 pt-2.5"
          >
            <div className="flex items-center gap-2 rounded-full border border-[#CFE2F2] bg-[#F6FAFD] py-1.5 pl-4 pr-1.5 focus-within:border-cyan">
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={500}
                placeholder={t("placeholder")}
                aria-label={t("placeholder")}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-ink-muted"
              />
              <button
                type="submit"
                disabled={!draft.trim() || busy}
                aria-label={t("send")}
                className="flex h-10 w-10 shrink-0 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-cyan text-white transition enabled:hover:bg-[#075985] disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-ink-muted">{t("note")}</p>
          </form>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t("close") : t("open")}
        className="group flex items-center gap-2.5 rounded-full bg-navy py-1.5 pl-1.5 pr-1.5 text-white shadow-[0_14px_40px_-12px_rgba(13,51,73,0.6)] ring-1 ring-white/10 transition hover:-translate-y-0.5 sm:pr-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/video/mate/mate-sphere-poster.webp" alt="" width={44} height={44} className="h-11 w-11 rounded-full" />
        <span className="hidden text-sm font-semibold sm:inline">{open ? t("close") : t("open")}</span>
      </button>
    </div>
  );
}
