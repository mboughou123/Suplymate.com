"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { c, hp } from "./cx";

/** Root of the redesigned homepage: scroll reveals and count-up numbers. */
export default function HomeV2Root({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.classList.add(hp.js);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add(hp.in);
          reveal.unobserve(e.target);
        }),
      { threshold: 0.12 },
    );
    root.querySelectorAll(`.${hp.rv}`).forEach((el) => reveal.observe(el));

    const counters = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          counters.unobserve(e.target);
          const el = e.target as HTMLElement;
          const to = Number(el.dataset.count);
          const start = performance.now();
          const tick = (now: number) => {
            const k = Math.min(1, (now - start) / 900);
            el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en");
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      { threshold: 0.6 },
    );
    if (!calm) root.querySelectorAll("[data-count]").forEach((el) => counters.observe(el));

    return () => {
      reveal.disconnect();
      counters.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={c("hp")}>
      {children}
    </div>
  );
}
