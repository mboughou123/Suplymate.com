"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageSquare, ThumbsUp } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { c, hp } from "./cx";
import { ExampleLogo } from "./ExampleLogos";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Filter tab active for each of the 6 scroll steps (All, Offers, Requests,
 * Discussions, Updates, My industries) — the step being described and the
 * matching filter light up together, as if the cursor had just clicked it. */
const FILTER_FOR_STEP = [0, 2, 1, 3, 5, 0];

/** `pulse` is a value that changes once when the demo cursor "clicks" this
 * button, so the cursor can toggle Follow/Like on a specific post without the
 * parent reaching into this component's own state. */
function Follow({ initial = false, pulse, cursorTarget }: { initial?: boolean; pulse?: number; cursorTarget?: boolean }) {
  const t = useTranslations("homeV2.network");
  const [on, setOn] = useState(initial);
  const seen = useRef(pulse);
  useEffect(() => {
    if (pulse !== undefined && pulse !== seen.current) {
      seen.current = pulse;
      setOn((v) => !v);
    }
  }, [pulse]);
  return (
    <button
      type="button"
      className={c(`fol ${on ? "on" : ""}`)}
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      {...(cursorTarget ? { "data-cursor-at": "" } : {})}
    >
      {on ? t("following") : t("follow")}
    </button>
  );
}

function Like({ count, initial = false, pulse, cursorTarget }: { count: number; initial?: boolean; pulse?: number; cursorTarget?: boolean }) {
  const [on, setOn] = useState(initial);
  const seen = useRef(pulse);
  useEffect(() => {
    if (pulse !== undefined && pulse !== seen.current) {
      seen.current = pulse;
      setOn((v) => !v);
    }
  }, [pulse]);
  return (
    <button
      type="button"
      className={c(on ? "like on" : "like")}
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      {...(cursorTarget ? { "data-cursor-at": "" } : {})}
    >
      <ThumbsUp aria-hidden />
      <span>{count + (on && !initial ? 1 : !on && initial ? -1 : 0)}</span>
    </button>
  );
}

/**
 * Moves the feed and highlight ring to the element tagged `data-t={step}`,
 * and drives a cursor dot to the precise clickable spot inside it (marked
 * `data-cursor-at`), so the demo reads as someone moving a mouse through the
 * feed and clicking as they go: a filter tab, a Follow button, a Like.
 */
function useFeedFocus(
  step: number,
  refs: {
    nf: React.RefObject<HTMLDivElement | null>;
    view: React.RefObject<HTMLDivElement | null>;
    canvas: React.RefObject<HTMLDivElement | null>;
    ring: React.RefObject<HTMLDivElement | null>;
    cursor: React.RefObject<HTMLDivElement | null>;
  },
  onArrive?: (step: number) => void,
) {
  useEffect(() => {
    const nf = refs.nf.current, view = refs.view.current, canvas = refs.canvas.current, ring = refs.ring.current, cursor = refs.cursor.current;
    if (!nf || !view || !canvas || !ring) return;

    function apply() {
      const target = nf!.querySelector<HTMLElement>(`[data-t="${step}"]`);
      if (!target) return;
      const nr = nf!.getBoundingClientRect(), tr = target.getBoundingClientRect();
      const pin = target.querySelector<HTMLElement>("[data-cursor-at]");
      // Read the pin's offset from its target *before* the canvas's pan
      // transform changes below — the panned container transitions over
      // .7s, so a live getBoundingClientRect() taken right after setting
      // the new transform would still report the pre-transition position.
      // The pin's offset relative to its own target box doesn't change
      // when the whole canvas pans, so it's safe to compute once here and
      // re-apply to the settled (x, y) below.
      const pinOffset = pin ? { x: pin.getBoundingClientRect().left - tr.left, y: pin.getBoundingClientRect().top - tr.top, w: pin.offsetWidth, h: pin.offsetHeight } : null;
      let x: number, y: number, w = tr.width;
      const h = tr.height;
      canvas!.classList.remove(hp["f-l"], hp["f-c"], hp["f-r"]);
      if (canvas!.contains(target)) {
        const cr = canvas!.getBoundingClientRect();
        const vw = view!.clientWidth, vh = view!.clientHeight, lx = tr.left - cr.left, ly = tr.top - cr.top;
        const tx = clamp(vw / 2 - (lx + w / 2), Math.min(0, vw - canvas!.offsetWidth), 0);
        const ty = clamp(h + 56 > vh ? 22 - ly : vh / 2 - (ly + h / 2), Math.min(0, vh - canvas!.offsetHeight), 0);
        canvas!.style.transform = `translate(${tx}px,${ty}px)`;
        x = view!.offsetLeft + tx + lx;
        y = view!.offsetTop + ty + ly;
        const col = target.closest<HTMLElement>("[data-col]")?.dataset.col ?? "c";
        canvas!.classList.add(hp[`f-${col}`]);
      } else {
        // At rest the first column shows: the left one, or the right one in Arabic.
        const rtl = getComputedStyle(nf!).direction === "rtl";
        canvas!.style.transform = `translate(${rtl ? Math.min(0, view!.clientWidth - canvas!.offsetWidth) : 0}px,0)`;
        x = tr.left - nr.left;
        y = tr.top - nr.top;
        w = Math.min(w, nf!.clientWidth - x - 8);
      }
      ring!.style.transform = `translate(${x - 6}px,${y - 6}px)`;
      ring!.style.width = `${w + 12}px`;
      ring!.style.height = `${h + 12}px`;

      if (cursor) {
        // Point at the specific clickable spot when one is marked, else the
        // bottom-right corner of the highlighted box — looks like a hand
        // resting over whatever is being described. Applied to the settled
        // (post-pan) x/y via the pre-pan offset captured above.
        const cx = pinOffset ? x + pinOffset.x + pinOffset.w / 2 : x + w - 20;
        const cy = pinOffset ? y + pinOffset.y + pinOffset.h / 2 : y + h - 18;
        cursor.style.transform = `translate(${cx}px,${cy}px)`;
        cursor.classList.remove(hp.click);
        // Force a reflow so the click-pulse class can be re-added even when
        // the cursor "clicks" the same spot twice in a row.
        void cursor.offsetWidth;
        const timer = setTimeout(() => {
          cursor.classList.add(hp.click);
          onArrive?.(step);
        }, 550);
        return () => clearTimeout(timer);
      }
    }

    const cleanup = apply();
    addEventListener("resize", apply);
    return () => {
      removeEventListener("resize", apply);
      cleanup?.();
    };
  }, [step, refs.nf, refs.view, refs.canvas, refs.ring, refs.cursor, onArrive]);
}

export default function HomeNetworkTeaser() {
  const t = useTranslations("homeV2.network");
  const types = useTranslations("homeV2.types");
  const lines = t.raw("lines") as string[];
  const filters = t.raw("filters") as string[];
  const companies = t.raw("companies") as [string, string, string][];
  const requests = t.raw("requests") as [string, string][];
  const trends = t.raw("trends") as [string, string][];
  const [beforeName, afterName] = t("eyebrow").split("Suplymate");
  const people = t.raw("peopleList") as [string, string, string][];
  const p1Tags = t.raw("p1.tags") as string[];

  const secRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const nf = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  // Bumped each time the cursor "clicks" somewhere, so a Follow/Like on the
  // currently described post can toggle once without extra plumbing.
  const [clickTick, setClickTick] = useState(0);
  const bumpClickTick = useCallback(() => setClickTick((n) => n + 1), []);
  const activeFilter = FILTER_FOR_STEP[step] ?? 0;
  useFeedFocus(step, { nf, view, canvas, ring, cursor }, bumpClickTick);

  useEffect(() => {
    const sec = secRef.current, sticky = stickyRef.current;
    if (!sec || !sticky) return;
    const onScroll = () => {
      const span = sec.offsetHeight - sticky.offsetHeight;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const p = clamp((top - sec.getBoundingClientRect().top) / span, 0, 0.999);
      setStep(Math.floor(p * lines.length));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [lines.length]);

  function jump(i: number) {
    const sec = secRef.current, sticky = stickyRef.current;
    if (!sec || !sticky) return;
    const span = sec.offsetHeight - sticky.offsetHeight;
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    scrollTo({ top: sec.offsetTop - top + ((i + 0.5) / lines.length) * span, behavior: "smooth" });
  }

  function clickFilter(filterIndex: number) {
    const stepForFilter = FILTER_FOR_STEP.indexOf(filterIndex);
    jump(stepForFilter === -1 ? 0 : stepForFilter);
  }

  return (
    <section className={c("nw")} id="network" ref={secRef}>
      <div className={c("nw-sticky")} ref={stickyRef}>
        <div className={c("nw-copy")}>
          <span className={c("eyebrow")}>
            {t("eyebrow")}{" "}
            <span className={c("chip c-soon")} style={{ textTransform: "none", letterSpacing: 0 }}>
              {t("soon")}
            </span>
          </span>
          <div className={c("nw-lines")} aria-live="polite">
            {lines.map((line, i) => (
              <p key={line} className={c(i === step ? "on" : "")} aria-hidden={i !== step}>
                {line}
              </p>
            ))}
          </div>
          <div className={c("nw-dots")}>
            {lines.map((line, i) => (
              <button key={line} type="button" className={c(i <= step ? "on" : "")} aria-label={t("step", { n: i + 1 })} onClick={() => jump(i)} />
            ))}
          </div>
          <div className={c("nw-cta")}>
            <Link href="/early-access" className={c("pillbtn p-ink")}>
              {t("cta")}
            </Link>
            <span>{t("ctaNote")}</span>
          </div>
        </div>
        <div className={c("nw-stage")}>
          <div className={c("nf")} ref={nf}>
            <div className={c("nf-top")}>
              <div className={c("nf-bar")}>
                <b>
                  {beforeName}Suply<span>mate</span>{afterName}
                </b>
                <span className={c("s")}>{t("search")}</span>
                <span className={c("post")}>{t("post")}</span>
              </div>
              <div className={c("nf-filters")} data-t="0">
                {filters.map((f, i) => (
                  <button
                    key={f}
                    type="button"
                    className={c(i === activeFilter ? "on" : "")}
                    onClick={() => clickFilter(i)}
                    {...(i === activeFilter ? { "data-cursor-at": "" } : {})}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className={c("nf-view")} ref={view}>
              <div className={c("nf-canvas")} ref={canvas}>
                <div className={c("nf-col l")} data-col="l">
                  <div className={c("box prof")} data-t="5">
                    <img className={c("av brand")} src="/brand/suplymate-icon-104.webp" alt="" width={52} height={52} />
                    <b>{t("you")}</b>
                    <small>{t("youSub")}</small>
                    <dl>
                      <dt>{t("views")}</dt>
                      <dd className={c("num")} data-cursor-at="">
                        128
                      </dd>
                      <dt>{t("quoteReqs")}</dt>
                      <dd className={c("num")}>6</dd>
                      <dt>{t("followers")}</dt>
                      <dd className={c("num")}>342</dd>
                    </dl>
                  </div>
                  <div className={c("box")}>
                    <p className={c("box-t")}>{t("toFollow")}</p>
                    {companies.map(([logo, name, where]) => (
                      <div key={name} className={c("row")}>
                        <ExampleLogo id={logo} />
                        <div>
                          <b>{name}</b>
                          <small>{where}</small>
                        </div>
                        <Follow />
                      </div>
                    ))}
                  </div>
                  <div className={c("box")}>
                    <p className={c("box-t")}>{t("openRequests")}</p>
                    {requests.map(([what, who]) => (
                      <div key={what} className={c("row")}>
                        <div>
                          <b>{what}</b>
                          <small>{who}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={c("nf-col c")} data-col="c">
                  <article className={c("post-c")} data-t="1">
                    <div className={c("pc-h")}>
                      <ExampleLogo id="sandline" size="lg" />
                      <div>
                        <b>{t("p1.who")}</b>
                        <small>
                          <span className={c("ty req")}>{types("request")}</span>
                          {t("p1.meta")}
                        </small>
                      </div>
                      <Follow cursorTarget pulse={step === 1 ? clickTick : undefined} />
                    </div>
                    <p className={c("post-t")}>{t("p1.title")}</p>
                    <p>{t("p1.body")}</p>
                    <div className={c("tags")}>
                      {p1Tags.map((tag, i) => (
                        <span key={tag} className={c(`chip ${i === 0 ? "c-steel" : "c-grey"}`)}>
                          {tag}
                        </span>
                      ))}
                      <span className={c("act")} style={{ marginLeft: "auto" }}>
                        {t("p1.act")}
                      </span>
                    </div>
                    <div className={c("pc-f")}>
                      <Like count={8} />
                      <button type="button">
                        <MessageSquare aria-hidden />
                        {t("p1.foot")}
                      </button>
                    </div>
                  </article>
                  <article className={c("post-c")} data-t="2">
                    <div className={c("pc-h")}>
                      <ExampleLogo id="arcmill" size="lg" />
                      <div>
                        <b>{t("p2.who")}</b>{" "}
                        <span className={c("chip c-ok")} style={{ padding: "1px 7px", fontSize: 11 }}>
                          {t("verified")}
                        </span>
                        <small>
                          <span className={c("ty off")}>{types("offer")}</span>
                          {t("p2.meta")}
                        </small>
                      </div>
                      <Follow />
                    </div>
                    <p className={c("post-t")}>{t("p2.title")}</p>
                    <p>{t("p2.body")}</p>
                    <div className={c("offer")}>
                      <div>
                        <b className={c("num")}>{t("p2.price")}</b>
                        <small>{t("p2.qty")}</small>
                      </div>
                      <span className={c("act")}>{t("p2.act")}</span>
                    </div>
                    <div className={c("pc-f")}>
                      <Like count={21} cursorTarget pulse={step === 2 ? clickTick : undefined} />
                      <button type="button">
                        <MessageSquare aria-hidden />
                        {t("p2.foot")}
                      </button>
                    </div>
                  </article>
                  <article className={c("post-c")} data-t="3">
                    <div className={c("pc-h")}>
                      <ExampleLogo id="brightfield" size="lg" />
                      <div>
                        <b>{t("p3.who")}</b>
                        <small>
                          <span className={c("ty dis")}>{types("discussion")}</span>
                          {t("p3.meta")}
                        </small>
                      </div>
                      <Follow initial />
                    </div>
                    <p className={c("post-t")}>{t("p3.title")}</p>
                    <div className={c("sum")}>
                      <b>{t("p3.sumTitle")}</b>
                      {t("p3.sum")}
                    </div>
                    <div className={c("pc-f")}>
                      <Like count={34} initial cursorTarget pulse={step === 3 ? clickTick : undefined} />
                      <button type="button">
                        <MessageSquare aria-hidden />
                        {t("p3.foot")}
                      </button>
                    </div>
                  </article>
                  <article className={c("post-c")}>
                    <div className={c("pc-h")}>
                      <ExampleLogo id="voltara" size="lg" />
                      <div>
                        <b>{t("p4.who")}</b>
                        <small>
                          <span className={c("ty upd")}>{types("update")}</span>
                          {t("p4.meta")}
                        </small>
                      </div>
                      <Follow />
                    </div>
                    <p className={c("post-t")}>{t("p4.title")}</p>
                    <p>{t("p4.body")}</p>
                    <div className={c("pc-f")}>
                      <Like count={15} />
                      <button type="button">
                        <MessageSquare aria-hidden />
                        {t("p4.foot")}
                      </button>
                    </div>
                  </article>
                </div>
                <div className={c("nf-col r")} data-col="r">
                  <div className={c("box")} data-t="4">
                    <p className={c("box-t")}>{t("today")}</p>
                    {trends.map(([what, note], i) => (
                      <div key={what} className={c("trend")}>
                        <b {...(i === 0 ? { "data-cursor-at": "" } : {})}>{what}</b>
                        <small>{note}</small>
                      </div>
                    ))}
                  </div>
                  <div className={c("box")}>
                    <p className={c("box-t")}>{t("people")}</p>
                    {people.map(([av, role, org], i) => (
                      <div key={role} className={c("row")}>
                        <span className={c(`av r ${["b", "t", "v"][i]}`)}>{av}</span>
                        <div>
                          <b>{role}</b>
                          <small>{org}</small>
                        </div>
                        <Follow />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className={c("ring")} ref={ring} aria-hidden />
            <div className={c("cursor")} ref={cursor} aria-hidden>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M5 3l14 6.2-6.1 2.1L10 18z" fill="#fff" stroke="#0D3349" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
            <span className={c("ex")}>{t("example")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
