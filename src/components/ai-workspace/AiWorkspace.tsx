"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, RotateCcw, Trash2, Sparkles, LogIn, Lock, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import MateSphere from "@/components/fx/MateSphere";
import WorkspaceTopBar from "@/components/ai-workspace/WorkspaceTopBar";
import WorkflowStrip from "@/components/ai-workspace/WorkflowStrip";
import Composer from "@/components/ai-workspace/Composer";
import IntelligencePanel from "@/components/ai-workspace/IntelligencePanel";
import { PLAN_LIMITS } from "@/lib/billing";
import {
  glass,
  mateChip,
  MATE_BACKGROUND,
  type AiBlock,
  type AiResponse,
  type ChatTurn,
  type EngineState,
  type OrbState,
  type PanelTab,
  type WorkflowStageId,
} from "@/components/ai-workspace/types";

type AiQuotaState = { limit: number | null; used: number; remaining: number | null };

const EXAMPLES = [
  "Find aluminum suppliers in California.",
  "I need 10 tons of steel delivered to San Diego.",
  "What's the difference between 6061 and 7075 aluminum?",
  "I want to build a house. What materials do I need?",
  "Compare steel, aluminum and stainless prices.",
  "I'm starting a manufacturing company. What suppliers should I look for?",
];

/** Same limit as the server; checked here so a big file is refused at once. */
const ATTACHMENT_LIMIT = 4 * 1024 * 1024;

const CAPABILITIES = [
  { title: "Supplier matches", body: "Real listed suppliers scored on price, delivery, quality, location and trust — with the reasons." },
  { title: "Price comparison", body: "Catalog material prices side by side, every row labelled with its source." },
  { title: "Material intelligence", body: "Properties, grades, alternatives, price drivers and manufacturing notes." },
  { title: "Sourcing strategy", body: "An 8-step plan from requirement to selected supplier, built for beginners too." },
];

function uid(p: string) {
  return `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function tabForBlocks(blocks: AiBlock[]): PanelTab {
  if (blocks.some((b) => b.type === "supplier_matches" || b.type === "request_matches")) return "matches";
  if (blocks.some((b) => b.type === "material_intel")) return "materials";
  if (blocks.some((b) => b.type === "price_comparison")) return "prices";
  return "strategy";
}

export default function AiWorkspace() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q");
  const { status } = useSession();

  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [orb, setOrb] = useState<OrbState>("breathing");
  const [stage, setStage] = useState<WorkflowStageId | null>(null);
  const [engine, setEngine] = useState<EngineState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [guestLimitHit, setGuestLimitHit] = useState(false);
  const [guestRemaining, setGuestRemaining] = useState<number | null>(null);
  const [aiQuota, setAiQuota] = useState<AiQuotaState | null>(null);
  const [quotaHit, setQuotaHit] = useState(false);
  const [tab, setTab] = useState<PanelTab>("matches");
  const conversationId = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);
  const lastSent = useRef<{ text: string; file: File | null }>({ text: "", file: null });

  const latestBlocks = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === "assistant" && m.blocks?.length) return m.blocks;
    }
    return [] as AiBlock[];
  }, [messages]);

  const hasConversation = messages.length > 0;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setEngine({
          source: data.engine === "openai" ? "openai" : "demo",
          note: typeof data.engineNote === "string" ? data.engineNote : null,
        });
        if (data.conversationId) conversationId.current = data.conversationId;
        if (Array.isArray(data.messages) && data.messages.length) {
          setMessages(
            data.messages.map((m: { role: "user" | "assistant"; content: string }) => ({
              id: uid(m.role),
              role: m.role,
              content: m.content,
            })),
          );
        }
      })
      .catch(() => setEngine({ source: "demo", note: null }));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const pickFile = useCallback((next: File | null) => {
    setError(null);
    if (next && next.size > ATTACHMENT_LIMIT) {
      setError("This file is too large. The limit is 4 MB.");
      return;
    }
    setFile(next);
  }, []);

  const send = useCallback(
    async (text: string, attached: File | null = null) => {
      const trimmed = text.trim();
      if ((!trimmed && !attached) || busy) return;
      lastSent.current = { text: trimmed, file: attached };
      const putBack = () => {
        setInput(trimmed);
        setFile(attached);
      };
      setFile(null);
      setError(null);
      setNeedsAuth(false);
      setGuestLimitHit(false);
      setQuotaHit(false);
      setInput("");

      const history = messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));
      const userTurn: ChatTurn = { id: uid("u"), role: "user", content: [trimmed, attached && `📎 ${attached.name}`].filter(Boolean).join("\n") };
      setMessages((m) => [...m, userTurn]);
      setBusy(true);
      setOrb(attached || /find|supplier|source|need/i.test(trimmed) ? "searching" : /compare|price|cheap/i.test(trimmed) ? "solving" : "working");

      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const payload = JSON.stringify({ message: trimmed, history, conversationId: conversationId.current });
        const form = new FormData();
        if (attached) {
          form.set("payload", payload);
          form.set("file", attached);
        }
        const res = await fetch("/api/ai", {
          method: "POST",
          ...(attached ? { body: form } : { headers: { "Content-Type": "application/json" }, body: payload }),
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => null)) as
          | (AiResponse & {
              conversationId?: string | null;
              error?: string;
              code?: string;
              guest?: boolean;
              guestRemaining?: number | null;
              aiQuota?: AiQuotaState | null;
            })
          | null;
        if (res.status === 401) {
          setNeedsAuth(true);
          setGuestLimitHit(data?.code === "guest_limit");
          if (data?.code === "guest_limit") setGuestRemaining(0);
          setMessages((m) => m.filter((x) => x.id !== userTurn.id));
          putBack();
          return;
        }
        if (res.status === 403 && data?.code === "ai_quota") {
          setQuotaHit(true);
          if (data.aiQuota) setAiQuota(data.aiQuota);
          setMessages((m) => m.filter((x) => x.id !== userTurn.id));
          putBack();
          return;
        }
        if (res.status === 400 && data?.code === "attachment") {
          // Sending the same file again would fail the same way: let them swap it.
          setMessages((m) => m.filter((x) => x.id !== userTurn.id));
          setInput(trimmed);
          setError(data.error ?? null);
          return;
        }
        if (!res.ok || !data) throw new Error(data?.error || "The assistant is unavailable. Please try again.");
        if (data.conversationId) conversationId.current = data.conversationId;
        setGuestRemaining(data.guest && typeof data.guestRemaining === "number" ? data.guestRemaining : null);
        setAiQuota(data.aiQuota ?? null);
        setEngine({ source: data.source, note: data.engineNote ?? null });
        setStage(data.stage);
        setOrb(data.state);
        setMessages((m) => [
          ...m,
          {
            id: uid("a"),
            role: "assistant",
            content: data.reply,
            blocks: data.blocks,
            requirement: data.requirement,
            source: data.source,
          },
        ]);
        if (data.blocks.length) setTab(tabForBlocks(data.blocks));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setMessages((m) => m.filter((x) => x.id !== userTurn.id));
          putBack();
        } else {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        setBusy(false);
        abortRef.current = null;
        window.setTimeout(() => setOrb("listening"), 400);
      }
    },
    [busy, messages],
  );

  useEffect(() => {
    if (initialQuery && !sentInitial.current && status !== "loading") {
      sentInitial.current = true;
      void send(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, status]);

  function retry() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages((m) => m.slice(0, m.lastIndexOf(lastUser)));
    void send(lastSent.current.text, lastSent.current.file);
  }

  function reset() {
    if (busy) return;
    setMessages([]);
    setStage(null);
    setError(null);
    setFile(null);
    conversationId.current = null;
    setOrb("breathing");
  }

  return (
    <div className="relative min-h-screen bg-[#060E1F] text-white">
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: MATE_BACKGROUND }} />

      <WorkspaceTopBar engine={engine} />

      <div className="relative mx-auto max-w-[1400px] px-4 pb-24 sm:px-6">
        <AnimatePresence mode="wait">
          {!hasConversation ? (
            <motion.section
              key="hero"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-4xl pt-5 text-center sm:pt-20"
            >
              <div className="mx-auto mb-3 flex justify-center max-sm:[zoom:0.62] sm:mb-4">
                <MateSphere size={168} />
              </div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs">
                <b className="font-semibold">Mate</b>
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                  Online
                </span>
              </p>
              <p className="eyebrow text-sky-300">Meet Mate — your AI sourcing expert</p>
              <h1 className="mx-auto mt-2 max-w-3xl font-display sm:mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Source smarter <span className="whitespace-nowrap text-sky-400">with AI.</span>
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-white/70 sm:mt-5 sm:text-lg">
                Find suppliers, compare prices, understand materials, and make better procurement decisions with an AI trained for industrial sourcing.
              </p>

              <div className="mx-auto mt-6 max-w-3xl text-left sm:mt-10">
                <Composer
                  value={input}
                  onChange={setInput}
                  onSend={() => send(input, file)}
                  file={file}
                  onFile={pickFile}
                  onStop={() => abortRef.current?.abort()}
                  busy={busy}
                  placeholder="Describe what you need, or attach a parts list…"
                  large
                />
                <p className="mt-2.5 text-center text-xs text-white/60">
                  Have a parts list? Attach it as Excel, CSV, PDF, Word or a photo. Suplymate doesn&apos;t keep the file.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => send(ex)}
                      disabled={busy}
                      className="cursor-pointer rounded-full border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white/75 sm:py-1.5 transition hover:border-sky-300/40 hover:bg-sky-400/10 hover:text-sky-100 disabled:opacity-50"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              {needsAuth && <AuthPrompt limitReached={guestLimitHit} />}
              {quotaHit && <QuotaPrompt limit={aiQuota?.limit ?? null} />}
              {error && <ErrorBanner error={error} onRetry={messages.length && messages[messages.length - 1].role === "user" ? retry : undefined} />}

              <div className="mt-14">
                <WorkflowStrip stage={null} />
              </div>

              <div className="mt-10 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
                {CAPABILITIES.map((c) => (
                  <div key={c.title} className={`${glass} p-4`}>
                    <Sparkles className="h-4 w-4 text-sky-300" aria-hidden />
                    <p className="mt-3 text-sm font-semibold text-white">{c.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/60">{c.body}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="pt-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <WorkflowStrip stage={stage} />
                <button
                  type="button"
                  onClick={reset}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-white/55 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> New conversation
                </button>
              </div>

              <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
                {/* Conversation */}
                <div className="flex min-h-[60vh] flex-col">
                  <div className="flex-1 space-y-4">
                    {messages.map((m) =>
                      m.role === "user" ? (
                        <div key={m.id} className="flex justify-end">
                          <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white">
                            {m.content}
                          </div>
                        </div>
                      ) : (
                        <div key={m.id} className="flex gap-3">
                          <span className="mt-1 shrink-0">
                            <MateSphere size={32} />
                          </span>
                          <div className="min-w-0 flex-1">
                            {m.requirement && (m.requirement.materials.length || m.requirement.location || m.requirement.quantity) ? (
                              <div className="mb-2 flex flex-wrap gap-1.5 text-[10px]">
                                {m.requirement.materials.map((x) => (
                                  <span key={x} className="rounded-md border border-sky-300/30 bg-sky-400/10 px-1.5 py-0.5 text-sky-200">{x}</span>
                                ))}
                                {m.requirement.quantity && <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-white/70">{m.requirement.quantity}</span>}
                                {m.requirement.location && <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-white/70">→ {m.requirement.location}</span>}
                              </div>
                            ) : null}
                            <div className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-sm font-medium leading-relaxed text-white">
                              {m.content}
                            </div>
                            {m.blocks && m.blocks.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5 lg:hidden">
                                {m.blocks.map((b) => (
                                  <button
                                    key={b.type}
                                    type="button"
                                    onClick={() => {
                                      setTab(tabForBlocks([b]));
                                      document.getElementById("intelligence-panel")?.scrollIntoView({ behavior: "smooth" });
                                    }}
                                    className={mateChip}
                                  >
                                    View {b.type === "request_matches" ? "suppliers by item" : b.type.replace("_", " ")}
                                    <ChevronRight className="h-3 w-3" aria-hidden />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ),
                    )}

                    {busy && (
                      <div className="flex items-center gap-3">
                        <span className="shrink-0">
                          <MateSphere size={32} />
                        </span>
                        <span className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white/10 px-3.5 py-3" aria-hidden>
                          {[0, 150, 300].map((d) => (
                            <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" style={{ animationDelay: `${d}ms` }} />
                          ))}
                        </span>
                        <p className="text-xs text-white/60">
                          {orb === "searching" ? "Searching listed suppliers…" : orb === "solving" ? "Comparing options…" : "Working on it…"}
                        </p>
                      </div>
                    )}
                    {needsAuth && <AuthPrompt limitReached={guestLimitHit} />}
              {quotaHit && <QuotaPrompt limit={aiQuota?.limit ?? null} />}
                    {error && <ErrorBanner error={error} onRetry={messages.length && messages[messages.length - 1].role === "user" ? retry : undefined} />}
                    <div ref={bottomRef} />
                  </div>

                  <div className="sticky bottom-4 mt-6">
                    <Composer
                      value={input}
                      onChange={setInput}
                      onSend={() => send(input, file)}
                  file={file}
                  onFile={pickFile}
                      onStop={() => abortRef.current?.abort()}
                      busy={busy}
                      placeholder="Ask a follow-up…"
                    />
                    {aiQuota?.limit != null && aiQuota.remaining !== null && status === "authenticated" && (
                      <p className="mt-2 text-center text-[11px] text-sky-200/80">
                        {aiQuota.remaining} of {aiQuota.limit} AI questions left this month ·{" "}
                        <Link href="/pricing" className="underline underline-offset-2 hover:text-white">
                          Upgrade
                        </Link>
                      </p>
                    )}
                    {guestRemaining !== null && status !== "authenticated" && (
                      <p className="mt-2 text-center text-[11px] text-sky-200/80">
                        Guest mode · {guestRemaining} free {guestRemaining === 1 ? "question" : "questions"} left ·{" "}
                        <Link href="/login?callbackUrl=/ai-assistant" className="underline underline-offset-2 hover:text-white">
                          Sign in
                        </Link>{" "}
                        to save your conversation
                      </p>
                    )}
                    <p className="mt-2 text-center text-[11px] text-white/40">
                      Mate uses Suplymate data for suppliers and prices. Verify important decisions.
                    </p>
                  </div>
                </div>

                {/* Intelligence panel */}
                <aside id="intelligence-panel" className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
                  <IntelligencePanel blocks={latestBlocks} tab={tab} onTab={setTab} />
                </aside>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function AuthPrompt({ limitReached = false }: { limitReached?: boolean }) {
  return (
    <div className={`${glass} mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 p-5 text-center sm:flex-row sm:text-left`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan/15 text-cyan-glow">
        <LogIn className="h-5 w-5" aria-hidden />
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-white">
          {limitReached ? "You've used your 3 free questions — sign in to keep asking Mate" : "Sign in to ask Mate"}
        </p>
        <p className="text-xs text-white/60">
          {limitReached
            ? `Free accounts include ${PLAN_LIMITS.free.aiQuestionsPerMonth} AI questions a month, saved conversations, supplier matching and material intelligence.`
            : "Free accounts include AI questions, supplier matching and material intelligence."}
        </p>
      </div>
      <Link href="/login?callbackUrl=/ai-assistant" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy-deep transition hover:bg-cyan-glow">
        Sign in
      </Link>
    </div>
  );
}

function QuotaPrompt({ limit }: { limit: number | null }) {
  return (
    <div className={`${glass} mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 p-5 text-center sm:flex-row sm:text-left`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan/15 text-cyan-glow">
        <Lock className="h-5 w-5" aria-hidden />
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-white">
          {limit !== null ? `You've used your ${limit} AI questions this month` : "You've reached your AI question limit"}
        </p>
        <p className="text-xs text-white/60">
          Basic includes {PLAN_LIMITS.basic.aiQuestionsPerMonth} questions a month; Pro and Enterprise are unlimited.
        </p>
      </div>
      <Link href="/pricing" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy-deep transition hover:bg-cyan-glow">
        Upgrade
      </Link>
    </div>
  );
}

function ErrorBanner({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto mt-4 flex max-w-xl items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-left">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden />
      <div className="flex-1 text-sm text-red-100">
        <p>{error}</p>
        {onRetry && (
        <button type="button" onClick={onRetry} className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Retry
        </button>
        )}
      </div>
    </div>
  );
}
