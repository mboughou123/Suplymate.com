"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ArrowUp, Search } from "lucide-react";
import MateSphere from "@/components/fx/MateSphere";

const PROMPT_KEYS = ["prompt1", "prompt2", "prompt3"] as const;

/** Start a conversation with Mate; the answer opens in the assistant. */
export default function MatePanel({ firstName }: { firstName: string }) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [input, setInput] = useState("");

  const ask = (text: string) => {
    const q = text.trim();
    router.push(q ? `/ai-assistant?q=${encodeURIComponent(q)}` : "/ai-assistant");
  };

  return (
    <section className="flex h-full min-w-0 flex-col rounded-3xl bg-[#EEF5FC] p-2 shadow-[0_1px_2px_rgba(11,46,79,0.05)]">
      <h2 className="px-3 pt-2.5 text-[15px] font-semibold text-ink-muted">{t("askMate")}</h2>
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">
        <span className="rounded-full bg-[#04101f] p-1 shadow-[0_18px_50px_-12px_rgba(3,105,161,0.55)]">
          <MateSphere size={132} />
        </span>
        <p className="mt-6 font-display text-xl font-semibold text-ink">{t("workspace.askGreeting", { name: firstName })}</p>
        <p className="mt-2 max-w-xs text-sm text-ink-muted">{t("mate.body")}</p>
      </div>
      <div className="rounded-2xl bg-white p-1.5">
        {PROMPT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => ask(t(`mate.${key}`))}
            className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-start text-sm text-ink-muted transition hover:bg-cyan-soft hover:text-ink"
          >
            <Search className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {t(`mate.${key}`)}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-2 rounded-2xl bg-white p-3 focus-within:ring-2 focus-within:ring-cyan/40"
      >
        <label htmlFor="mate-ask" className="sr-only">{t("mate.inputLabel")}</label>
        <textarea
          id="mate-ask"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              ask(input);
            }
          }}
          placeholder={t("mate.placeholder")}
          className="w-full resize-none bg-transparent px-1 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <div className="flex justify-end">
          <button type="submit" aria-label={t("mate.ask")} className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white transition hover:bg-cyan">
            <ArrowUp className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </form>
    </section>
  );
}
