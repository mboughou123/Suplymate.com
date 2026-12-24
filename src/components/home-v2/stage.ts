import { useCallback, useEffect, useState } from "react";
import { hp } from "./cx";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Turns the scroll position inside a tall section with a sticky child into a step. */
export function useScrollSteps(
  secRef: React.RefObject<HTMLElement | null>,
  stickyRef: React.RefObject<HTMLDivElement | null>,
  count: number,
) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const sec = secRef.current, sticky = stickyRef.current;
    if (!sec || !sticky) return;
    const onScroll = () => {
      const span = sec.offsetHeight - sticky.offsetHeight;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const p = clamp((top - sec.getBoundingClientRect().top) / span, 0, 0.999);
      setStep(Math.floor(p * count));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [secRef, stickyRef, count]);

  const jump = useCallback(
    (i: number) => {
      const sec = secRef.current, sticky = stickyRef.current;
      if (!sec || !sticky) return;
      const span = sec.offsetHeight - sticky.offsetHeight;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      scrollTo({ top: sec.offsetTop - top + ((i + 0.5) / count) * span, behavior: "smooth" });
    },
    [secRef, stickyRef, count],
  );

  return { step, jump };
}

/**
 * Moves the canvas and highlight ring to the element tagged `data-t={step}`,
 * and drives a cursor dot to the precise clickable spot inside it (marked
 * `data-cursor-at`), so the demo reads as someone moving a mouse through the
 * feed and clicking as they go: a filter tab, a Follow button, a Like.
 */
export function useStageFocus(
  step: number,
  refs: {
    nf: React.RefObject<HTMLDivElement | null>;
    view: React.RefObject<HTMLDivElement | null>;
    canvas: React.RefObject<HTMLDivElement | null>;
    ring: React.RefObject<HTMLDivElement | null>;
    cursor: React.RefObject<HTMLDivElement | null>;
  },
  onArrive?: (step: number) => void,
  /** Change it when a step points at a different element than before. */
  contentKey?: string,
) {
  useEffect(() => {
    const nf = refs.nf.current, view = refs.view.current, canvas = refs.canvas.current, ring = refs.ring.current, cursor = refs.cursor.current;
    if (!nf || !view || !canvas || !ring) return;

    function apply(click = true) {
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
        canvas!.style.transform = "translate(0,0)";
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
        if (!click) return;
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
    const remeasure = () => void apply(false);
    addEventListener("resize", remeasure);
    // Boxes can grow after they are focused (content that loads or changes).
    const observer = new ResizeObserver(remeasure);
    observer.observe(canvas);
    return () => {
      removeEventListener("resize", remeasure);
      observer.disconnect();
      cleanup?.();
    };
  }, [step, refs.nf, refs.view, refs.canvas, refs.ring, refs.cursor, onArrive, contentKey]);
}
