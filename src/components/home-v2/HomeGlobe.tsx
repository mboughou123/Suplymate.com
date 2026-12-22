"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Bell, BadgeCheck, Building2, Check, Cog, FileText, HardHat, Layers, Package, Ship, Stethoscope, Wrench, Zap, type LucideIcon } from "lucide-react";
import { createEarthRenderer } from "./earth-gl";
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
const ROUTE_DEFS: [number, number, number][] = [
  [0, 0, 0.07], [1, 1, 0.09], [2, 2, 0.2], [3, 3, 0.07], [4, 4, 0.08], [5, 5, 0.1],
  [6, 0, 0.06], [7, 5, 0.08], [4, 2, 0.05], [0, 3, 0.08],
];
/** Degrees per second the Earth turns on its own. */
const SPIN = 2.4;
const EARTH_TEXTURE = "/images/globe/earth-blue-marble.jpg";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const vec = ([lo, la]: [number, number]): Vec => [
  Math.cos(la * RAD) * Math.cos(lo * RAD),
  Math.cos(la * RAD) * Math.sin(lo * RAD),
  Math.sin(la * RAD),
];

function useGlobe(stageRef: React.RefObject<HTMLDivElement | null>, earthRef: React.RefObject<HTMLCanvasElement | null>, canvasRef: React.RefObject<HTMLCanvasElement | null>, pinsRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    const cv = canvasRef.current;
    const pinsBox = pinsRef.current;
    const ctx = cv?.getContext("2d");
    if (!stage || !cv || !pinsBox || !ctx) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const earthCv = earthRef.current;
    const earth = earthCv ? createEarthRenderer(earthCv, EARTH_TEXTURE, () => kick()) : null;
    const routes: Route[] = ROUTE_DEFS.map(([s, b, lift]) => ({ a: vec(SUPPLIER_PINS[s][1]), b: vec(BUYERS[b]), lift }));
    const pinEls = Array.from(pinsBox.children) as HTMLElement[];
    const pinVec = [...SUPPLIER_PINS.map((s) => vec(s[1])), ...BUYERS.map(vec)];

    let W = 0, H = 0, R = 0, cx = 0, cy = 0, lon = 66, lat = -9, t0: number | null = null, last = 0;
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
      earth?.resize(W, H, cx, cy, R, dpr);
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
      if (t0 === null) t0 = last = now;
      const t = (now - t0) / 1000;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!calm && !dragging) lon -= SPIN * dt;
      const l0 = lon * RAD, p0 = lat * RAD;
      sL0 = Math.sin(l0); cL0 = Math.cos(l0); sP0 = Math.sin(p0); cP0 = Math.cos(p0);
      earth?.draw(sL0, cL0, sP0, cP0);

      const g = ctx!;
      g.clearRect(0, 0, W, H);
      if (!earth?.ready()) {
        // No WebGL (or the photo is still loading): a plain ocean-blue disc.
        const fill = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
        fill.addColorStop(0, "#1E5AA8"); fill.addColorStop(1, "#0A2348");
        g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = fill; g.fill();
      }

      g.lineCap = "round";
      routes.forEach((r, i) => {
        const prog = calm ? 1 : clamp((t - 0.4 - i * 0.22) / 1.2, 0, 1), N = 48, m = Math.round(N * prog);
        let pen = false;
        g.beginPath();
        for (let j = 0; j <= m; j++) {
          const p = onArc(r, j / N);
          if (p[2] < 0.02) { pen = false; continue; }
          if (pen) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]);
          pen = true;
        }
        g.strokeStyle = "rgba(125, 211, 252, 0.85)"; g.lineWidth = 1.6;
        g.shadowColor = "rgba(56, 189, 248, 0.9)"; g.shadowBlur = 6;
        g.stroke();
        g.shadowBlur = 0;
        if (calm || prog < 1) return;
        // A shipment travelling the route, with a short fading trail.
        const head = (t * 0.16 + i * 0.37) % 1;
        for (let k = 8; k >= 0; k--) {
          const p = onArc(r, Math.max(0, head - k * 0.014));
          if (p[2] < 0.05) continue;
          g.globalAlpha = k === 0 ? 1 : 0.5 * (1 - k / 9);
          g.beginPath(); g.arc(p[0], p[1], k === 0 ? 3.6 : 2.6 - k * 0.18, 0, 7);
          g.fillStyle = k === 0 ? "#FFFFFF" : "#7DD3FC";
          if (k === 0) { g.shadowColor = "#38BDF8"; g.shadowBlur = 12; }
          g.fill();
          g.shadowBlur = 0;
        }
        g.globalAlpha = 1;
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
      earth?.dispose();
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", onResize);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
    };
  }, [stageRef, earthRef, canvasRef, pinsRef]);
}

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  metals: Layers,
  construction: HardHat,
  packaging: Package,
  machinery: Cog,
  "hardware-components": Wrench,
  biomedical: Stethoscope,
  "electrical-industrial": Zap,
};

export default function HomeGlobe({
  supplierCount,
  countryCount,
  verifiedCount,
  topCountries,
  logos,
  materialCount,
  materialNames,
  industries,
}: {
  supplierCount: number;
  countryCount: number;
  verifiedCount: number;
  topCountries: { name: string; count: number }[];
  logos: { id: string; name: string; logoUrl: string }[];
  materialCount: number;
  materialNames: string[];
  industries: { id: string; name: string }[];
}) {
  const t = useTranslations("homeV2.globe");
  const toasts = t.raw("toasts") as { title: string; body: string }[];
  const stageRef = useRef<HTMLDivElement>(null);
  const earthRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState(0);
  const [calm, setCalm] = useState(false);
  useGlobe(stageRef, earthRef, canvasRef, pinsRef);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalm(true);
      return;
    }
    const timer = setInterval(() => setToast((i) => (i + 1) % toasts.length), TOAST_MS);
    return () => clearInterval(timer);
  }, [toasts.length]);

  const toastIcons = [<FileText key="q" />, <Check key="o" />, <Bell key="a" />];
  const topMax = Math.max(1, ...topCountries.map((x) => x.count));
  const shownMaterials = materialNames.slice(0, 6);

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
        <canvas ref={earthRef} className={c("earth")} aria-hidden />
        <canvas ref={canvasRef} className={c("routes")} aria-hidden />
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
          <div className={c("mw big")}>
            <small>{t("suppliers")}</small>
            <b className={c("num")} data-count={supplierCount}>{supplierCount.toLocaleString("en")}</b>
            <div className={c("mw-logos")}>
              <span className={c("stack")}>
                {logos.map((l) => (
                  <Image key={l.id} src={l.logoUrl} alt={l.name} title={l.name} width={36} height={36} />
                ))}
              </span>
              {verifiedCount > 0 && (
                <span className={c("mw-chip")}>
                  <BadgeCheck aria-hidden /> {verifiedCount.toLocaleString("en")} {t("verified")}
                </span>
              )}
            </div>
          </div>

          <div className={c("mw")}>
            <small>{t("countries")}</small>
            <b className={c("num")} data-count={countryCount}>{countryCount}</b>
            <ul className={c("mw-bars")}>
              {topCountries.map((x) => (
                <li key={x.name}>
                  <span>{x.name}</span>
                  <i style={{ width: `${Math.max(8, (x.count / topMax) * 100)}%` }} />
                  <em>{x.count}</em>
                </li>
              ))}
            </ul>
          </div>

          <div className={c("mw")}>
            <small>{t("materials")}</small>
            <b className={c("num")} data-count={materialCount}>{materialCount}</b>
            <ul className={c("mw-tags")}>
              {shownMaterials.map((m) => (
                <li key={m}>{m}</li>
              ))}
              {materialCount > shownMaterials.length && <li className={c("more")}>+{materialCount - shownMaterials.length}</li>}
            </ul>
          </div>

          <div className={c("mw")}>
            <small>{t("industries")}</small>
            <b className={c("num")} data-count={industries.length}>{industries.length}</b>
            <ul className={c("mw-icons")}>
              {industries.map((ind) => {
                const Icon = INDUSTRY_ICONS[ind.id] ?? Layers;
                return (
                  <li key={ind.id} title={ind.name}>
                    <Icon aria-hidden />
                    <span className="sr-only">{ind.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
