"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Bell, Building2, Check, FileText, Ship } from "lucide-react";
import { GLOBE_DOTS } from "./globe-dots";
import { c } from "./cx";

type Vec = [number, number, number];
type Route = { a: Vec; b: Vec; lift: number };

const RAD = Math.PI / 180;
const TOAST_MS = 2600;

/** Listed suppliers shown as pins: logo file key and [lon, lat]. */
const SUPPLIER_PINS: [string, [number, number]][] = [
  ["emsteel", [54.5, 24.3]],
  ["tata-steel", [86.2, 22.8]],
  ["xwa", [113.6, 34.2]],
  ["foliflex", [77.2, 28.6]],
  ["heidelberg", [8.7, 49.4]],
  ["cemex", [-100.3, 25.65]],
  ["ezz-steel", [32.3, 29.6]],
  ["vulcan", [-86.8, 33.5]],
];
/** Example buyer sites the routes end at. */
const BUYERS: [number, number][] = [[39.7, -4], [103.8, 1.4], [29, 41], [79.9, 6.9], [-7.6, 33.6], [-74.1, 4.7]];
const ROUTE_DEFS: [number, number, number][] = [[0, 0, 0.07], [1, 1, 0.09], [2, 2, 0.2], [3, 3, 0.07], [4, 4, 0.08], [5, 5, 0.1]];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const vec = ([lo, la]: [number, number]): Vec => [
  Math.cos(la * RAD) * Math.cos(lo * RAD),
  Math.cos(la * RAD) * Math.sin(lo * RAD),
  Math.sin(la * RAD),
];

function useGlobe(stageRef: React.RefObject<HTMLDivElement | null>, canvasRef: React.RefObject<HTMLCanvasElement | null>, pinsRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    const cv = canvasRef.current;
    const pinsBox = pinsRef.current;
    const ctx = cv?.getContext("2d");
    if (!stage || !cv || !pinsBox || !ctx) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = GLOBE_DOTS.length / 2;
    const sl = new Float32Array(n), cl = new Float32Array(n), sp = new Float32Array(n), cp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const l = GLOBE_DOTS[2 * i] * RAD, p = GLOBE_DOTS[2 * i + 1] * RAD;
      sl[i] = Math.sin(l); cl[i] = Math.cos(l); sp[i] = Math.sin(p); cp[i] = Math.cos(p);
    }
    const routes: Route[] = ROUTE_DEFS.map(([s, b, lift]) => ({ a: vec(SUPPLIER_PINS[s][1]), b: vec(BUYERS[b]), lift }));
    const pinEls = Array.from(pinsBox.children) as HTMLElement[];
    const pinVec = [...SUPPLIER_PINS.map((s) => vec(s[1])), ...BUYERS.map(vec)];

    let W = 0, H = 0, R = 0, cx = 0, cy = 0, lon = 66, lat = -9, t0: number | null = null;
    let visible = false, dragging = false, px = 0, py = 0, raf = 0;
    let sL0 = 0, cL0 = 1, sP0 = 0, cP0 = 1;

    function size() {
      W = stage!.clientWidth;
      R = W < 700 ? W * 0.75 : W * 0.358;
      H = Math.round(R * 1.256);
      cx = W / 2;
      cy = R * 1.13;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv!.width = W * dpr; cv!.height = H * dpr; cv!.style.height = `${H}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function project(v: Vec, k = 1): Vec {
      const x1 = v[0] * cL0 + v[1] * sL0, y1 = -v[0] * sL0 + v[1] * cL0;
      const d = x1 * cP0 + v[2] * sP0, u = -x1 * sP0 + v[2] * cP0;
      return [cx + R * y1 * k, cy - R * u * k, d];
    }
    function onArc(r: Route, t: number): Vec {
      const dot = clamp(r.a[0] * r.b[0] + r.a[1] * r.b[1] + r.a[2] * r.b[2], -1, 1);
      const w = Math.acos(dot), s = Math.sin(w) || 1, ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s;
      return project([ka * r.a[0] + kb * r.b[0], ka * r.a[1] + kb * r.b[1], ka * r.a[2] + kb * r.b[2]], 1 + r.lift * Math.sin(Math.PI * t));
    }
    function place(el: HTMLElement, p: Vec, min = 0.12) {
      el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
      el.style.opacity = p[2] > min && p[1] < H + 10 ? "1" : "0";
    }
    function frame(now: number) {
      if (t0 === null) t0 = now;
      const t = (now - t0) / 1000;
      const l0 = (lon + (calm || dragging ? 0 : 9 * Math.sin(t * 0.22))) * RAD, p0 = lat * RAD;
      sL0 = Math.sin(l0); cL0 = Math.cos(l0); sP0 = Math.sin(p0); cP0 = Math.cos(p0);
      const g = ctx!;
      g.clearRect(0, 0, W, H);
      g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = "#F6FAFD"; g.fill(); g.strokeStyle = "#DDE9F2"; g.lineWidth = 1; g.stroke();
      g.fillStyle = "#0369A1";
      for (let i = 0; i < n; i++) {
        const x1 = cp[i] * (cl[i] * cL0 + sl[i] * sL0), d = x1 * cP0 + sp[i] * sP0;
        if (d <= 0.03) continue;
        const y = cy - R * (-x1 * sP0 + sp[i] * cP0);
        if (y > H + 3) continue;
        g.globalAlpha = 0.2 + 0.62 * d;
        g.beginPath(); g.arc(cx + R * cp[i] * (-cl[i] * sL0 + sl[i] * cL0), y, (W < 700 ? 0.8 : 1.05) + 1.4 * d, 0, 7); g.fill();
      }
      g.globalAlpha = 1; g.strokeStyle = "#0369A1"; g.lineWidth = 2; g.lineCap = "round";
      routes.forEach((r, i) => {
        const prog = calm ? 1 : clamp((t - 0.3 - i * 0.3) / 1.3, 0, 1), N = 44, m = Math.round(N * prog);
        let pen = false;
        g.beginPath();
        for (let j = 0; j <= m; j++) {
          const p = onArc(r, j / N);
          if (p[2] < 0.02) { pen = false; continue; }
          if (pen) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]);
          pen = true;
        }
        g.stroke();
        if (!calm && prog === 1 && i) {
          const p = onArc(r, (t * 0.22 + i * 0.31) % 1);
          if (p[2] > 0.05) {
            g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fillStyle = "#38BDF8"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke();
            g.strokeStyle = "#0369A1"; g.lineWidth = 2; g.fillStyle = "#0369A1";
          }
        }
      });
      pinVec.forEach((v, i) => place(pinEls[i], project(v)));
      place(pinEls[pinEls.length - 1], onArc(routes[0], calm ? 0.56 : (t / 14 + 0.3) % 1), 0.05);
      if (visible && !calm) kick();
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame((now) => { raf = 0; frame(now); });
    };

    size(); kick();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    io.observe(stage);
    const onResize = () => { size(); kick(); };
    addEventListener("resize", onResize);
    const down = (e: PointerEvent) => { dragging = true; px = e.clientX; py = e.clientY; stage.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      lon -= (e.clientX - px) * 0.28; lat = clamp(lat + (e.clientY - py) * 0.12, -28, 22);
      px = e.clientX; py = e.clientY; kick();
    };
    const up = () => { dragging = false; };
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", onResize);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
    };
  }, [stageRef, canvasRef, pinsRef]);
}

export default function HomeGlobe({
  supplierCount,
  countryCount,
  materialCount,
  industryCount,
}: {
  supplierCount: number;
  countryCount: number;
  materialCount: number;
  industryCount: number;
}) {
  const t = useTranslations("homeV2.globe");
  const toasts = t.raw("toasts") as { title: string; body: string }[];
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState(0);
  const [calm, setCalm] = useState(false);
  useGlobe(stageRef, canvasRef, pinsRef);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalm(true);
      return;
    }
    const timer = setInterval(() => setToast((i) => (i + 1) % toasts.length), TOAST_MS);
    return () => clearInterval(timer);
  }, [toasts.length]);

  const toastIcons = [<FileText key="q" />, <Check key="o" />, <Bell key="a" />];

  return (
    <section className={c("globe-sec")} id="globe">
      <div className={c("wrap")}>
        <div className={c("head center rv")} style={{ marginBottom: 0 }}>
          <span className={c("eyebrow")}>{t("eyebrow")}</span>
          <h2 className={c("t")}>{t("title")}</h2>
          <p className={c("lead")}>{t("lead")}</p>
        </div>
      </div>
      <div className={c("gstage")} ref={stageRef}>
        <canvas ref={canvasRef} aria-hidden />
        <div ref={pinsRef} aria-hidden>
          {SUPPLIER_PINS.map(([k]) => (
            <div key={k} className={c("pin")}>
              <Image src={`/images/suppliers/logos/logo-${k}.png`} alt="" width={40} height={40} />
            </div>
          ))}
          {BUYERS.map((b) => (
            <div key={b.join()} className={c("pin buyer")}>
              <Building2 />
            </div>
          ))}
          <div className={c("pin ship")}>
            <Ship />
          </div>
        </div>
        <div className={c("toasts")}>
          {toasts.map((x, i) => (
            <div key={x.title} className={c(`toast t${i + 1} ${calm || i === toast ? "on" : ""}`)}>
              <i className={c(i === 1 ? "ok" : "")}>{toastIcons[i]}</i>
              <div>
                <b>{x.title}</b>
                <span>{x.body}</span>
              </div>
            </div>
          ))}
        </div>
        <span className={c("ghint")}>{t("hint")}</span>
      </div>
      <div className={c("metrics")}>
        <div className={c("wrap")}>
          <div className={c("big")}>
            <b className={c("num")} data-count={supplierCount}>{supplierCount.toLocaleString("en")}</b>
            <small>{t("suppliers")}</small>
          </div>
          <div>
            <b className={c("num")} data-count={countryCount}>{countryCount}</b>
            <small>{t("countries")}</small>
          </div>
          <div>
            <b className={c("num")} data-count={materialCount}>{materialCount}</b>
            <small>{t("materials")}</small>
          </div>
          <div>
            <b className={c("num")} data-count={industryCount}>{industryCount}</b>
            <small>{t("industries")}</small>
          </div>
        </div>
      </div>
    </section>
  );
}
