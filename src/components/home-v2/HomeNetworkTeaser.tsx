"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageSquare, ThumbsUp } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { c, hp } from "./cx";
import { ExampleLogo } from "./ExampleLogos";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Follow({ initial = false }: { initial?: boolean }) {
  const t = useTranslations("homeV2.network");
  const [on, setOn] = useState(initial);
  return (
    <button type="button" className={c(`fol ${on ? "on" : ""}`)} aria-pressed={on} onClick={() => setOn((v) => !v)}>
      {on ? t("following") : t("follow")}
    </button>
  );
}

function Like({ count, initial = false }: { count: number; initial?: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button type="button" className={c(on ? "like on" : "like")} aria-pressed={on} onClick={() => setOn((v) => !v)}>
      <ThumbsUp aria-hidden />
      <span>{count + (on && !initial ? 1 : !on && initial ? -1 : 0)}</span>
    </button>
  );
}

/** Moves the feed and highlight ring to the element tagged `data-t={step}`. */
function useFeedFocus(step: number, refs: {
  nf: React.RefObject<HTMLDivElement | null>;
  view: React.RefObject<HTMLDivElement | null>;
  canvas: React.RefObject<HTMLDivElement | null>;
  ring: React.RefObject<HTMLDivElement | null>;
}) {
  useEffect(() => {
    const nf = refs.nf.current, view = refs.view.current, canvas = refs.canvas.current, ring = refs.ring.current;
    if (!nf || !view || !canvas || !ring) return;

    function apply() {
      const target = nf!.querySelector<HTMLElement>(`[data-t="${step}"]`);
      if (!target) return;
      const nr = nf!.getBoundingClientRect(), tr = target.getBoundingClientRect();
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
        canvas!.style.transform = "translate(0,0)";
        x = tr.left - nr.left;
        y = tr.top - nr.top;
        w = Math.min(w, nf!.clientWidth - x - 8);
      }
      ring!.style.transform = `translate(${x - 6}px,${y - 6}px)`;
      ring!.style.width = `${w + 12}px`;
      ring!.style.height = `${h + 12}px`;
    }

    apply();
    addEventListener("resize", apply);
    return () => removeEventListener("resize", apply);
  }, [step, refs.nf, refs.view, refs.canvas, refs.ring]);
}

export default function HomeNetworkTeaser() {
  const t = useTranslations("homeV2.network");
  const types = useTranslations("homeV2.types");
  const lines = t.raw("lines") as string[];
  const filters = t.raw("filters") as string[];
  const companies = t.raw("companies") as [string, string, string][];
  const requests = t.raw("requests") as [string, string][];
  const trends = t.raw("trends") as [string, string][];
  const people = t.raw("peopleList") as [string, string, string][];
  const p1Tags = t.raw("p1.tags") as string[];

  const secRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const nf = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useFeedFocus(step, { nf, view, canvas, ring });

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
                  Suply<span>mate</span> Network
                </b>
                <span className={c("s")}>{t("search")}</span>
                <span className={c("post")}>{t("post")}</span>
              </div>
              <div className={c("nf-filters")} data-t="0">
                {filters.map((f, i) => (
                  <span key={f} className={c(i === 0 ? "on" : "")}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className={c("nf-view")} ref={view}>
              <div className={c("nf-canvas")} ref={canvas}>
                <div className={c("nf-col l")} data-col="l">
                  <div className={c("box prof")} data-t="5">
                    <img className={c("av brand")} src="/icon.png" alt="" width={52} height={52} />
                    <b>{t("you")}</b>
                    <small>{t("youSub")}</small>
                    <dl>
                      <dt>{t("views")}</dt>
                      <dd className={c("num")}>128</dd>
                      <dt>{t("quoteReqs")}</dt>
                      <dd className={c("num")}>6</dd>
                      <dt>{t("followers")}</dt>
                      <dd className={c("num")}>342</dd>
                    </dl>
                  </div>
                  <div className={c("box")}>
                    <h5>{t("toFollow")}</h5>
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
                    <h5>{t("openRequests")}</h5>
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
                      <Follow />
                    </div>
                    <h4>{t("p1.title")}</h4>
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
                    <h4>{t("p2.title")}</h4>
                    <p>{t("p2.body")}</p>
                    <div className={c("offer")}>
                      <div>
                        <b className={c("num")}>{t("p2.price")}</b>
                        <small>{t("p2.qty")}</small>
                      </div>
                      <span className={c("act")}>{t("p2.act")}</span>
                    </div>
                    <div className={c("pc-f")}>
                      <Like count={21} />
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
                    <h4>{t("p3.title")}</h4>
                    <div className={c("sum")}>
                      <b>{t("p3.sumTitle")}</b>
                      {t("p3.sum")}
                    </div>
                    <div className={c("pc-f")}>
                      <Like count={34} initial />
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
                    <h4>{t("p4.title")}</h4>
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
                    <h5>{t("today")}</h5>
                    {trends.map(([what, note]) => (
                      <div key={what} className={c("trend")}>
                        <b>{what}</b>
                        <small>{note}</small>
                      </div>
                    ))}
                  </div>
                  <div className={c("box")}>
                    <h5>{t("people")}</h5>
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
            <span className={c("ex")}>{t("example")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
