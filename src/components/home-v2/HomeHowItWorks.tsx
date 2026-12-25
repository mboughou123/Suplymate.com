"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { c } from "./cx";

type Tab = "cmp" | "price" | "rfq";
type SortKey = "price" | "lead" | "moq";

const OFFERS = [
  { letter: "A", country: 0, price: 585, lead: 21, moq: 25, av: "" },
  { letter: "B", country: 1, price: 562, lead: 35, moq: 50, av: "b" },
  { letter: "C", country: 2, price: 598, lead: 14, moq: 20, av: "t" },
] as const;

const PRICE_BASES: [number, number][] = [[612, 11], [585, 23], [2480, 37], [9350, 51]];
const RANGES = [30, 180, 365] as const;
const POINTS = 60;

/** Deterministic example series ending at `base`, so server and client agree. */
function series(base: number, seed: number): number[] {
  let s = seed, v = 1;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: number[] = [];
  for (let i = 0; i < 365; i++) {
    v *= 1 + (rand() - 0.497) * 0.022;
    out.push(v);
  }
  const k = base / out[364];
  return out.map((x) => x * k);
}

function sample(all: number[], range: number): number[] {
  const a = all.slice(-range);
  return Array.from({ length: POINTS }, (_, i) => a[Math.round((i * (a.length - 1)) / (POINTS - 1))]);
}

function linePath(v: number[]): string {
  const lo = Math.min(...v), hi = Math.max(...v);
  const y = (x: number) => 200 - ((x - lo) / (hi - lo || 1)) * 170;
  return v.map((x, i) => `${i ? "L" : "M"}${((i * 600) / (POINTS - 1)).toFixed(1)} ${y(x).toFixed(1)}`).join("");
}

function CompareDemo() {
  const tonne = useTranslations("catalog.unit")("tonne");
  const t = useTranslations("homeV2.how");
  const countries = t.raw("countries") as string[];
  const [sort, setSort] = useState<SortKey>("price");
  const [picked, setPicked] = useState<string | null>(null);
  const rows = useMemo(() => [...OFFERS].sort((a, b) => a[sort] - b[sort]), [sort]);
  const best: Record<SortKey, string> = { price: t("bestPrice"), lead: t("bestLead"), moq: t("bestMoq") };
  const sorts: [SortKey, string][] = [["price", t("sortPrice")], ["lead", t("sortLead")], ["moq", t("sortMoq")]];

  return (
    <div className={c("ui")}>
      <div className={c("ui-h")}>
        <b>{t("compareHead")}</b>
        <span className={c("ex")}>{t("exampleOffers")}</span>
      </div>
      <div className={c("seg")}>
        {t("sortBy")}
        {sorts.map(([k, label]) => (
          <button key={k} type="button" className={c(sort === k ? "on" : "")} aria-pressed={sort === k} onClick={() => setSort(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className={c("cmp")}>
        <div className={c("cmp-row hd")}>
          <span>{t("colSupplier")}</span>
          <span>{t("colPrice")}</span>
          <span>{t("colLead")}</span>
          <span>{t("colMoq")}</span>
        </div>
        {rows.map((o, i) => {
          const name = t("supplierName", { letter: o.letter });
          const tag = (k: SortKey) => (k === sort && i === 0 ? <em>{best[k]}</em> : null);
          return (
            <button
              key={o.letter}
              type="button"
              className={c(`cmp-row ${picked === name ? "sel" : ""}`)}
              aria-pressed={picked === name}
              onClick={() => setPicked(name)}
            >
              <span className={c("who")}>
                <span className={c(`av ${o.av}`)}>{o.letter}</span>
                <span>
                  <b>{name}</b>
                  <small>{t("millIn", { country: countries[o.country] })}</small>
                </span>
              </span>
              <span className={c("v num")}>${o.price} / {tonne}{tag("price")}</span>
              <span className={c("v num")}>{t("days", { n: o.lead })}{tag("lead")}</span>
              <span className={c("v num")}>{o.moq} {tonne}{tag("moq")}</span>
            </button>
          );
        })}
      </div>
      <div className={c("ui-foot")}>
        <span>{picked ? t("askHint", { name: picked }) : t("pickHint")}</span>
        <Link href="/rfqs" className={c("pillbtn p-acc")}>
          {t("requestQuote")}
        </Link>
      </div>
    </div>
  );
}

function PriceDemo() {
  const locale = useLocale();
  const t = useTranslations("homeV2.how");
  const materials = t.raw("materials") as string[];
  const all = useMemo(() => PRICE_BASES.map(([base, seed]) => series(base, seed)), []);
  const [mat, setMat] = useState(0);
  const [range, setRange] = useState<(typeof RANGES)[number]>(180);
  const [alert, setAlert] = useState(false);
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null);
  const target = useMemo(() => sample(all[mat], range), [all, mat, range]);
  const [shown, setShown] = useState(target);
  const shownRef = useRef(shown);
  const chartRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const from = shownRef.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 320), e = 1 - Math.pow(1 - k, 3);
      const next = from.map((f, i) => f + (target[i] - f) * e);
      shownRef.current = next;
      setShown(next);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const now = target[POINTS - 1];
  const chg = ((now - target[0]) / target[0]) * 100;
  const rangeLabel = range === 30 ? t("range1m") : range === 180 ? t("range6m") : t("range1y");
  const d = linePath(shown);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = chartRef.current!.getBoundingClientRect();
    const i = Math.max(0, Math.min(POINTS - 1, Math.round(((e.clientX - r.left) / r.width) * (POINTS - 1))));
    const tipW = tipRef.current?.offsetWidth ?? 0;
    setHover({ i, x: Math.max(0, Math.min(r.width - tipW, (i / (POINTS - 1)) * r.width - tipW / 2)) });
  }

  const hoverDate = hover
    ? new Date(Date.now() - (POINTS - 1 - hover.i) * (range / (POINTS - 1)) * 864e5).toLocaleDateString(locale, { day: "numeric", month: "short" })
    : "";

  return (
    <div className={c("ui")}>
      <div className={c("ui-h")}>
        <div className={c("seg")}>
          {materials.map((m, i) => (
            <button key={m} type="button" className={c(i === mat ? "on" : "")} aria-pressed={i === mat} onClick={() => setMat(i)}>
              {m}
            </button>
          ))}
        </div>
        <span className={c("ex")}>{t("exampleData")}</span>
      </div>
      <div className={c("px-top")}>
        <b className={c("num")}>
          ${Math.round(now).toLocaleString("en")} <small>{t("perTonne")}</small>
        </b>
        <span className={c(`num ${chg > 0 ? "up" : "down"}`)}>
          {t(chg > 0 ? "up" : "down", { pct: Math.abs(chg).toFixed(1), range: rangeLabel })}
        </span>
      </div>
      <div className={c("chart")} ref={chartRef} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden>
          <g stroke="#EBEBEB">
            <path d="M0 55h600M0 110h600M0 165h600" vectorEffect="non-scaling-stroke" />
          </g>
          <path d={`${d}L600 220L0 220Z`} fill="#0369A1" fillOpacity=".07" />
          <path d={d} fill="none" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {hover && (
            <path
              d={`M${((hover.i * 600) / (POINTS - 1)).toFixed(1)} 0V220`}
              stroke="#0A0A0A"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
              opacity=".5"
            />
          )}
        </svg>
        <div
          ref={tipRef}
          className={c("tip num")}
          style={{ opacity: hover ? 1 : 0, transform: `translate(${hover?.x ?? 0}px,-6px)` }}
        >
          {hover ? `$${Math.round(target[hover.i]).toLocaleString("en")} ${t("perTonne")}, ${hoverDate}` : ""}
        </div>
      </div>
      <div className={c("ui-foot")}>
        <div className={c("seg")}>
          {RANGES.map((r) => (
            <button key={r} type="button" className={c(r === range ? "on" : "")} aria-pressed={r === range} onClick={() => setRange(r)}>
              {["zh", "ar", "ja", "ko", "hi"].includes(locale) ? t(r === 30 ? "range1m" : r === 180 ? "range6m" : "range1y") : r === 30 ? "1M" : r === 180 ? "6M" : locale === "fr" ? "1A" : "1Y"}
            </button>
          ))}
        </div>
        <button type="button" className={c(`switch ${alert ? "on" : ""}`)} aria-pressed={alert} onClick={() => setAlert((v) => !v)}>
          <i aria-hidden />
          <span>{alert ? t("alertOn") : t("alertOff")}</span>
        </button>
      </div>
    </div>
  );
}

type RfqStage = { step: 0 } | { step: 1; answered: number } | { step: 2; who: string };

function RfqDemo() {
  const tonne = useTranslations("catalog.unit")("tonne");
  const t = useTranslations("homeV2.how");
  const materials = t.raw("rfqMaterials") as string[];
  const countries = t.raw("countries") as string[];
  const [mat, setMat] = useState(0);
  const [qty, setQty] = useState(200);
  const [to, setTo] = useState(() => t("defaultTo"));
  const [stage, setStage] = useState<RfqStage>({ step: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const base = [585, 612, 640][mat];
  const quotes = [
    { letter: "A", country: countries[0], delta: 0, lead: 21, av: "" },
    { letter: "B", country: countries[1], delta: -23, lead: 35, av: "b" },
    { letter: "C", country: countries[2], delta: 13, lead: 14, av: "t" },
  ];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function send() {
    timers.current.forEach(clearTimeout);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStage({ step: 1, answered: calm ? 3 : 0 });
    if (calm) return;
    timers.current = [0, 1, 2].map((i) => setTimeout(() => setStage({ step: 1, answered: i + 1 }), 700 + i * 650));
  }

  const name = (letter: string) => t("supplierName", { letter });
  const step = stage.step;

  return (
    <div className={c("ui")}>
      <div className={c("ui-h")}>
        <b>{t("newRequest")}</b>
        <span className={c("ex")}>{t("exampleFlow")}</span>
      </div>
      <div className={c("steps")}>
        {[t("step1"), t("step2"), t("step3")].map((label, i) => (
          <span key={label} className={c(i <= step ? "on" : "")}>
            {label}
          </span>
        ))}
      </div>
      {stage.step === 0 && (
        <div className={c("rf")}>
          <div>
            <label>{t("material")}</label>
            <div className={c("seg")}>
              {materials.map((m, i) => (
                <button key={m} type="button" className={c(i === mat ? "on" : "")} aria-pressed={i === mat} onClick={() => setMat(i)}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label>{t("quantity")}</label>
            <div className={c("qty")}>
              <button type="button" aria-label={t("less")} onClick={() => setQty((q) => Math.max(50, q - 50))}>
                −
              </button>
              <b className={c("num")}>{qty} {tonne}</b>
              <button type="button" aria-label={t("more")} onClick={() => setQty((q) => Math.min(2000, q + 50))}>
                +
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="hp-rf-to">{t("deliverTo")}</label>
            <input id="hp-rf-to" className={c("inp")} value={to} maxLength={60} onChange={(e) => setTo(e.target.value)} />
          </div>
          <button type="button" className={c("pillbtn p-acc")} style={{ justifySelf: "start" }} onClick={send}>
            {t("send")}
          </button>
        </div>
      )}
      {stage.step === 1 && (
        <div className={c("rf")}>
          <div className={c("waiting")} aria-live="polite">
            {stage.answered < 3 && (
              <span className={c("dots")} aria-hidden>
                <u />
                <u />
                <u />
              </span>
            )}
            {stage.answered === 0
              ? t("sending", { qty, material: materials[mat] })
              : stage.answered < 3
                ? t("answered", { n: stage.answered })
                : t("allAnswered")}
          </div>
          <div className={c("rf")}>
            {quotes.slice(0, stage.answered).map((q) => (
              <div key={q.letter} className={c("quote")}>
                <span className={c(`av ${q.av}`)}>{q.letter}</span>
                <div>
                  <b>{name(q.letter)}</b>
                  <small>
                    {t("millIn", { country: q.country })}, {t("days", { n: q.lead })}
                  </small>
                </div>
                <strong className={c("num")}>${base + q.delta} / {tonne}</strong>
                <button type="button" className={c("pillbtn p-line")} onClick={() => setStage({ step: 2, who: name(q.letter) })}>
                  {t("choose")}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {stage.step === 2 && (
        <div className={c("rf done")}>
          <i>
            <Check aria-hidden />
          </i>
          <b>{t("orderSent", { name: stage.who })}</b>
          <p>{t("orderBody", { qty, material: materials[mat], to: to.trim() || t("defaultTo") })}</p>
          <button type="button" className={c("pillbtn p-line")} style={{ justifySelf: "center" }} onClick={() => setStage({ step: 0 })}>
            {t("again")}
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomeHowItWorks() {
  const t = useTranslations("homeV2.how");
  const [tab, setTab] = useState<Tab>("cmp");
  const tabs: [Tab, string][] = [["cmp", t("tabCompare")], ["price", t("tabPrice")], ["rfq", t("tabRfq")]];

  const copy: Record<Tab, { title: string; body: string; b1: string; b2: string; link: string; href: string }> = {
    cmp: { title: t("compareTitle"), body: t("compareBody"), b1: t("compareB1"), b2: t("compareB2"), link: t("compareLink"), href: "/suppliers/compare" },
    price: { title: t("priceTitle"), body: t("priceBody"), b1: t("priceB1"), b2: t("priceB2"), link: t("priceLink"), href: "/price-charts" },
    rfq: { title: t("rfqTitle"), body: t("rfqBody"), b1: t("rfqB1"), b2: t("rfqB2"), link: t("rfqLink"), href: "/rfqs" },
  };
  const cur = copy[tab];

  return (
    <section className={c("sec grey")} id="how">
      <div className={c("wrap")}>
        <div className={c("head rv")}>
          <span className={c("eyebrow")}>{t("eyebrow")}</span>
          <h2 className={c("t")}>{t("title")}</h2>
        </div>
        <div className={c("tabs rv")} role="tablist">
          {tabs.map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={c(tab === k ? "on" : "")} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className={c("panel on")} key={tab} role="tabpanel">
          <div>
            <h3 className={c("t")}>{cur.title}</h3>
            <p>{cur.body}</p>
            <ul>
              <li>
                <Check aria-hidden />
                {cur.b1}
              </li>
              <li>
                <Check aria-hidden />
                {cur.b2}
              </li>
            </ul>
            <Link className={c("tlink")} href={cur.href}>
              {cur.link} <ArrowRight aria-hidden />
            </Link>
          </div>
          {tab === "cmp" ? <CompareDemo /> : tab === "price" ? <PriceDemo /> : <RfqDemo />}
        </div>
      </div>
    </section>
  );
}
