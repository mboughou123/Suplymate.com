"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUp, BatteryFull, Binoculars, ChevronRight, Columns3, LineChart, RotateCcw, Signal, Wifi } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { HOME_PRODUCT_MODULE_LINKS, type HomeProductModuleKey } from "@/lib/home-product-module-links";
import { ComparePreview, ScoutPreview, WatchPreview } from "./ModulePreviews";
import MateParticles, { type MateAgent } from "./MateParticles";
import MateSphere from "@/components/fx/MateSphere";

const MODULES: {
  key: HomeProductModuleKey;
  icon: typeof Binoculars;
  Preview: () => React.JSX.Element;
}[] = [
  { key: "scout", icon: Binoculars, Preview: ScoutPreview },
  { key: "compare", icon: Columns3, Preview: ComparePreview },
  { key: "watch", icon: LineChart, Preview: WatchPreview },
];

const AGENT_ICON: Record<MateAgent, typeof Binoculars> = { scout: Binoculars, compare: Columns3, watch: LineChart };

type DemoStep = { user: string; mate: string; agent: MateAgent; result: string };
type Bubble =
  | { kind: "mate"; text: string }
  | { kind: "user"; text: string }
  | { kind: "route"; text: string; agent: MateAgent }
  | { kind: "result"; text: string; agent: MateAgent };

const TYPE_MS = 26;
const THINK_MS = 950;
const RESULT_MS = 900;
const NEXT_MS = 2600;
const LOOP_MS = 4200;
const FADE_MS = 500;

function bubblesFor(steps: DemoStep[], askWhat: string, agentLabel: (a: MateAgent) => string): Bubble[] {
  return [
    { kind: "mate", text: askWhat },
    ...steps.flatMap((s): Bubble[] => [
      { kind: "user", text: s.user },
      { kind: "mate", text: s.mate },
      { kind: "route", text: agentLabel(s.agent), agent: s.agent },
      { kind: "result", text: s.result, agent: s.agent },
    ]),
  ];
}

/** Scripted, looping conversation with Mate that routes each ask to an agent. */
function useDemo(steps: DemoStep[], askWhat: string, agentLabel: (a: MateAgent) => string, rootRef: React.RefObject<HTMLElement | null>) {
  const [bubbles, setBubbles] = useState<Bubble[]>([{ kind: "mate", text: askWhat }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [agent, setAgent] = useState<MateAgent | null>(null);
  const [run, setRun] = useState(0);
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const script = useRef({ steps, askWhat, agentLabel });
  script.current = { steps, askWhat, agentLabel };
  const replay = useCallback(() => setRun((r) => r + 1), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [rootRef]);

  useEffect(() => {
    const { steps, askWhat, agentLabel } = script.current;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBubbles(bubblesFor(steps, askWhat, agentLabel));
      setAgent(steps[steps.length - 1]?.agent ?? null);
      return;
    }
    setBubbles([{ kind: "mate", text: askWhat }]);
    setDraft("");
    setThinking(false);
    setAgent(null);
    setFading(false);
    if (!visible) return;

    let at = 700;
    const later = (ms: number, fn: () => void) => {
      at += ms;
      timers.push(setTimeout(fn, at));
    };
    for (const step of steps) {
      for (let i = 1; i <= step.user.length; i++) later(TYPE_MS, () => setDraft(step.user.slice(0, i)));
      later(380, () => {
        setDraft("");
        setBubbles((b) => [...b, { kind: "user", text: step.user }]);
        setThinking(true);
      });
      later(THINK_MS, () => {
        setThinking(false);
        setAgent(step.agent);
        setBubbles((b) => [...b, { kind: "mate", text: step.mate }, { kind: "route", text: agentLabel(step.agent), agent: step.agent }]);
      });
      later(RESULT_MS, () => setBubbles((b) => [...b, { kind: "result", text: step.result, agent: step.agent }]));
      at += NEXT_MS;
    }
    later(LOOP_MS - NEXT_MS, () => setFading(true));
    later(FADE_MS, () => setRun((r) => r + 1));
    return () => timers.forEach(clearTimeout);
  }, [run, visible]);

  return { bubbles, draft, thinking, agent, fading, replay };
}

function GhostPanel({ label, className }: { label: string; className: string }) {
  return (
    <div
      aria-hidden
      className={`absolute hidden rounded-2xl border border-cyan/10 bg-white/50 p-5 shadow-glass backdrop-blur-sm lg:block ${className}`}
    >
      <p className="text-sm font-semibold tracking-tight text-cyan/40">
        <span className="text-cyan/60">{label.split(" ")[0]}</span> {label.split(" ").slice(1).join(" ")}
      </p>
      <div className="mt-4 space-y-2">
        <div className="h-2 w-3/4 rounded-full bg-slate-200/70" />
        <div className="h-2 w-1/2 rounded-full bg-slate-200/50" />
      </div>
    </div>
  );
}

const CONNECTOR_PATHS: Record<MateAgent, string> = {
  scout: "M600 0 V40 C600 80 200 60 200 140",
  compare: "M600 0 V140",
  watch: "M600 0 V40 C600 80 1000 60 1000 140",
};

function Connectors({ active }: { active: MateAgent | null }) {
  return (
    <svg aria-hidden viewBox="0 0 1200 140" preserveAspectRatio="none" className="mx-auto -mb-2 mt-2 hidden h-28 w-full md:block" fill="none">
      {(Object.keys(CONNECTOR_PATHS) as MateAgent[]).map((k) => (
        <g key={k}>
          <path
            d={CONNECTOR_PATHS[k]}
            stroke="currentColor"
            strokeWidth={active === k ? 3 : 2}
            className={`transition-colors duration-500 ${active === k ? "text-cyan" : "text-cyan/40"}`}
          />
          {active === k && (
            <path
              key={`${k}-pulse`}
              d={CONNECTOR_PATHS[k]}
              stroke="#38BDF8"
              strokeWidth={4}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.12 1"
              className="motion-safe:animate-orch-flow"
            />
          )}
        </g>
      ))}
      <circle cx="600" cy="0" r="4" className="fill-cyan" />
    </svg>
  );
}

function ChatBubble({ bubble }: { bubble: Bubble }) {
  const t = useTranslations("homeOrchestrator");
  switch (bubble.kind) {
    case "mate":
      return (
        <div className="motion-safe:animate-fade-up">
          <p className="inline-block max-w-[88%] rounded-2xl rounded-bl-md bg-white/10 px-3.5 py-2 font-medium text-white">{bubble.text}</p>
        </div>
      );
    case "user":
      return (
        <div className="flex justify-end motion-safe:animate-fade-up">
          <p className="inline-block max-w-[88%] rounded-2xl rounded-br-md bg-sky-500 px-3.5 py-2 font-medium text-white">{bubble.text}</p>
        </div>
      );
    case "route": {
      const Icon = AGENT_ICON[bubble.agent];
      return (
        <div className="motion-safe:animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/30 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200">
            <Icon className="h-3 w-3" aria-hidden />
            {t("routedTo", { agent: bubble.text })}
            <ChevronRight className="h-3 w-3" aria-hidden />
          </span>
        </div>
      );
    }
    case "result": {
      const Icon = AGENT_ICON[bubble.agent];
      return (
        <div className="motion-safe:animate-fade-up">
          <div className="inline-flex max-w-[92%] items-start gap-2 rounded-2xl rounded-bl-md border border-emerald-300/30 bg-emerald-400/10 px-3.5 py-2 text-emerald-50">
            <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden />
            <span className="font-medium">{bubble.text}</span>
          </div>
        </div>
      );
    }
    default: {
      const unreachable: never = bubble;
      return unreachable;
    }
  }
}

export default function OrchestratorStage() {
  const t = useTranslations("homeOrchestrator");
  const m = useTranslations("homeModules");
  const steps = t.raw("demo") as DemoStep[];
  const agentLabel = useCallback((a: MateAgent) => t(`agents.${a}`), [t]);
  const cardRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const { bubbles, draft, thinking, agent, fading, replay } = useDemo(steps, t("askWhat"), agentLabel, cardRef);
  // The phone shows Mate's greeting until the first message is sent.
  const started = bubbles.length > 1;

  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !agent || rail.scrollWidth <= rail.clientWidth) return;
    const card = rail.querySelector<HTMLElement>(`[data-agent="${agent}"]`);
    if (card) rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
  }, [agent]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  }, [bubbles, thinking]);

  return (
    <div className="relative mx-auto mt-block-lg max-w-5xl">
      <MateParticles
        agent={agent}
        className="absolute left-1/2 top-[-6%] z-0 aspect-square w-[min(760px,130%)] -translate-x-1/2 opacity-70 [mask-image:radial-gradient(circle,black_40%,transparent_70%)]"
      />
      <GhostPanel label={t("ghostLeft")} className="left-0 top-24 w-56 -rotate-1" />
      <GhostPanel label={t("ghostRight")} className="right-0 top-16 w-56 rotate-1" />

      <div ref={cardRef} className="relative mx-auto max-w-2xl text-center">
        <h2 className="font-display text-heading-lg text-ink sm:text-[2rem] sm:leading-tight">
          {t("cardTitlePrefix")} <span className="gradient-text">{t("cardTitleAccent")}</span> {t("cardTitleSuffix")}
        </h2>
        <Link
          id="ai-demo-run"
          href="/ai-assistant"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cyan px-4 py-1.5 text-xs font-semibold text-white shadow-glow transition hover:bg-[#075985]"
        >
          {t("learnMore")}
          <span className="sr-only">Mate AI</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>

        {/* Phone: Mate's greeting with the sphere, then the example conversation. */}
        <div className="relative mx-auto mt-8 w-full max-w-[360px] rounded-[3.2rem] bg-[#0A0F1A] p-[11px] text-left shadow-[0_40px_90px_-30px_rgba(13,51,73,0.65),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[2.5rem] bg-[radial-gradient(130%_75%_at_50%_16%,#14366A_0%,#0B1E3D_48%,#060E1F_100%)] text-white">
            <div aria-hidden className="absolute left-1/2 top-2.5 h-7 w-24 -translate-x-1/2 rounded-full bg-black" />
            <div aria-hidden className="flex items-center justify-between px-7 pt-3.5 text-[13px] font-semibold">
              <span>9:41</span>
              <span className="flex items-center gap-1.5">
                <Signal className="h-3.5 w-3.5" />
                <Wifi className="h-3.5 w-3.5" />
                <BatteryFull className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 px-5 text-xs">
              <b className="font-semibold">Mate</b>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                {t("online")}
              </span>
              <span className="ml-auto whitespace-nowrap rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-medium text-white/70">
                {t("demoBadge")}
              </span>
              <button
                type="button"
                onClick={replay}
                aria-label={t("replay")}
                title={t("replay")}
                className="rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>

            <div
              className={`flex flex-col items-center transition-all duration-700 ease-out ${
                started ? "h-[92px] pt-1" : "h-[330px] pt-6"
              }`}
            >
              <div className={`transition-transform duration-700 ease-out ${started ? "scale-[0.4] -translate-y-[62px]" : "scale-100"}`}>
                <MateSphere size={196} />
              </div>
              <div className={`text-center transition-opacity duration-300 ${started ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                <p className="mt-5 font-serif text-[1.65rem] font-light leading-tight text-white/85">{t("phoneHello")}</p>
                <p className="text-[1.65rem] font-semibold leading-tight tracking-tight">{t("phoneAsk")}</p>
              </div>
            </div>

            <div
              ref={logRef}
              className={`flex-1 space-y-3 overflow-y-auto px-4 pb-3 text-sm transition-opacity duration-500 [scrollbar-width:none] ${
                fading || !started ? "opacity-0" : "opacity-100"
              }`}
              aria-live="polite"
            >
              {bubbles.map((b, i) => (
                <ChatBubble key={i} bubble={b} />
              ))}
              {thinking && (
                <div className="motion-safe:animate-fade-up" aria-label={t("typing")}>
                  <span className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white/10 px-3.5 py-3">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                </div>
              )}
            </div>

            <div className="mx-3 mb-4 flex items-center gap-3 rounded-full border border-white/10 bg-white/5 py-2 pl-4 pr-2 backdrop-blur">
              <p className={`flex-1 truncate text-sm ${draft ? "text-white" : "text-white/55"}`}>
                {draft || t("idleHint")}
                {draft && <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-white" aria-hidden />}
              </p>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                  draft ? "bg-sky-400 text-[#06213F]" : "bg-white/10 text-white/70"
                }`}
                aria-hidden
              >
                <ArrowUp className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <Connectors active={agent} />

      <div
        ref={railRef}
        className="relative -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:mt-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
      >
        {MODULES.map(({ key, icon: Icon, Preview }) => {
          const on = agent === key;
          return (
            <article
              key={key}
              data-agent={key}
              className={`panel-glass panel-glass-hover flex w-[84%] shrink-0 snap-center flex-col overflow-hidden transition duration-500 sm:w-[60%] md:w-auto ${
                on ? "-translate-y-1 ring-2 ring-cyan/60 shadow-glow" : ""
              }`}
            >
              <div className="border-b border-slate-100 bg-gradient-to-br from-cyan/5 via-white to-slate-50">
                <Preview />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                    on ? "border-cyan bg-cyan text-white" : "border-cyan/20 bg-cyan/5 text-cyan"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-heading-sm text-ink">{m(`${key}Title`)}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{m(`${key}Description`)}</p>
                <Link
                  href={HOME_PRODUCT_MODULE_LINKS[key]}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan transition hover:gap-2.5"
                >
                  {m("readMore")}
                  <span className="sr-only">{m(`${key}Title`)}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
