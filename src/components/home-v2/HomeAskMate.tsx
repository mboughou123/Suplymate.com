"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import MateSphere from "@/components/fx/MateSphere";

const TYPE_MS = 38;
const HOLD_MS = 2200;
const ERASE_MS = 16;

/** Types out an example question, holds it, erases it, then moves to the next. */
function useTypedExamples(examples: string[]) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(examples[0] ?? "");

  useEffect(() => {
    if (examples.length === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const target = examples[index];
    let n = 0;
    setShown("");
    const type = () => {
      if (cancelled) return;
      n += 1;
      setShown(target.slice(0, n));
      if (n < target.length) timer = setTimeout(type, TYPE_MS);
      else timer = setTimeout(erase, HOLD_MS);
    };
    const erase = () => {
      if (cancelled) return;
      n -= 1;
      setShown(target.slice(0, Math.max(0, n)));
      if (n > 0) timer = setTimeout(erase, ERASE_MS);
      else setIndex((i) => (i + 1) % examples.length);
    };
    timer = setTimeout(type, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [examples, index]);

  return { question: examples[index] ?? "", shown };
}

/** Hero bar: Mate's sphere and a typed example question that opens Mate with it. */
export default function HomeAskMate() {
  const t = useTranslations("homeV2.hero");
  const [examples] = useState(() => t.raw("askExamples") as string[]);
  const { question, shown } = useTypedExamples(examples);

  return (
    <div className="mx-auto mt-10 w-full max-w-[600px] text-left">
      <p className="mb-2.5 text-center text-[13.5px] text-ink-muted">{t("askIntro")}</p>
      <Link
        href={{ pathname: "/ai-assistant", query: { q: question } }}
        aria-label={t("askAria", { question })}
        className="group flex items-center gap-3 rounded-full bg-[radial-gradient(120%_220%_at_0%_50%,#14366A_0%,#0B1E3D_55%,#060E1F_100%)] p-1.5 pr-2 shadow-[0_18px_50px_-18px_rgba(13,51,73,0.7)] ring-1 ring-white/10 transition hover:-translate-y-0.5"
      >
        <MateSphere size={48} className="shrink-0" />
        <span className="min-w-0 flex-1 truncate text-[15px] text-white/90" aria-hidden>
          {shown}
          <span className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] animate-pulse bg-sky-300" />
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-[#06213F] transition group-hover:bg-sky-300">
          {t("askButton")}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
