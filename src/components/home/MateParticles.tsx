"use client";

import { useEffect, useRef } from "react";

export type MateAgent = "scout" | "compare" | "watch";

/** Hue (0–1) the swarm drifts toward while an agent is working. */
const AGENT_HUE: Record<MateAgent, number> = { scout: 0.55, compare: 0.47, watch: 0.4 };
const BASE_HUE = 0.62;

/**
 * 2D port of the Mate particle swarm: points on a breathing, turbulent sphere.
 * Decorative only; it animates while on screen and honours reduced motion.
 */
export default function MateParticles({ agent, className = "" }: { agent: MateAgent | null; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const agentRef = useRef(agent);
  const boostRef = useRef(0);

  useEffect(() => {
    agentRef.current = agent;
    if (agent) boostRef.current = 1.2;
  }, [agent]);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let N = 0, P = new Float32Array(0), W = 0, H = 0, dpr = 1, running = false, raf = 0;
    let hueNow = BASE_HUE, mx = 0, my = 0, rx = 0, ry = 0;
    const t0 = performance.now();

    function size() {
      const r = cv!.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      cv!.width = W * dpr; cv!.height = H * dpr;
      const n = matchMedia("(max-width: 768px)").matches ? 2400 : 5200;
      if (n !== N) {
        N = n;
        P = new Float32Array(N * 3);
        for (let i = 0; i < N * 3; i++) P[i] = (Math.random() - 0.5) * 100;
      }
    }

    function frame(now: number) {
      const time = (now - t0) / 1000;
      const target = agentRef.current ? AGENT_HUE[agentRef.current] : BASE_HUE;
      hueNow += (target - hueNow) * 0.04;
      boostRef.current *= 0.97;
      const boost = boostRef.current;
      rx += (my - rx) * 0.05; ry += (mx - ry) * 0.05;
      const radius = 52, turb = 0.4 + boost * 0.4, shell = 0.28, t = time * (0.75 + boost);
      const rot = time * 0.0367 + ry * 0.6, cR = Math.cos(rot), sR = Math.sin(rot), cX = Math.cos(rx * 0.4), sX = Math.sin(rx * 0.4);
      const S = (Math.min(W, H) * 0.42) / radius, cx = W / 2, cy = H / 2, cam = 95;
      const g = ctx!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const golden = 2.399963229728653, breath = 1 + 0.06 * Math.sin(t * 1.2) + 0.03 * Math.sin(t * 2.7 + 1.3);
      for (let i = 0; i < N; i++) {
        const frac = (i + 0.5) / N, y0 = 1 - 2 * frac, r0 = Math.sqrt(Math.max(0, 1 - y0 * y0)), th = golden * i;
        const x = r0 * Math.cos(th), y = y0, z = r0 * Math.sin(th);
        const w1 = Math.sin(3 * x + t * 1.7 + Math.cos(2 * z - t)) * Math.cos(2 * y - t * 1.3);
        const w2 = Math.sin(4 * z - t * 1.1 + Math.cos(3 * x + t * 0.7)) * Math.cos(3 * y + t);
        const w3 = Math.sin(2 * y + t * 2.1 + Math.cos(4 * x - t * 0.5)) * Math.cos(2 * z + t * 0.9);
        const band = 0.5 + 0.5 * Math.sin(frac * 6.28318 * 3 + t * 0.6);
        const rMod = breath * (1 - band * shell * (0.55 + 0.35 * Math.sin(th * 0.5 + t)));
        const j = i * 3;
        P[j] += (x * radius * rMod + w1 * turb * 4.5 - P[j]) * 0.1;
        P[j + 1] += (y * radius * rMod + w2 * turb * 3.5 - P[j + 1]) * 0.1;
        P[j + 2] += (z * radius * rMod + w3 * turb * 4.5 - P[j + 2]) * 0.1;
        const ax = P[j] * cR - P[j + 2] * sR, az0 = P[j] * sR + P[j + 2] * cR;
        const ay = P[j + 1] * cX - az0 * sX, az = P[j + 1] * sX + az0 * cX;
        const k = cam / (cam - az), px = cx + ax * S * k, py = cy - ay * S * k;
        const swirl = 0.5 + 0.5 * Math.sin(th + t * 0.8);
        const hue = 0.48 + 0.28 * swirl + 0.04 * Math.sin(t + frac * 12) + (hueNow - BASE_HUE) * 0.9;
        const depth = Math.max(0.15, Math.min(1, (az + radius) / (2 * radius)));
        const light = Math.min(0.62, Math.max(0.3, 0.46 + 0.16 * w2 * turb));
        g.fillStyle = `hsla(${(((hue % 1) + 1) % 1) * 360},${70 + 18 * swirl}%,${light * 100}%,${0.18 + depth * 0.55})`;
        const s = 0.8 + depth * 1.3 * k;
        g.fillRect(px - s / 2, py - s / 2, s, s);
      }
      if (running) raf = requestAnimationFrame(frame);
    }

    const start = () => {
      if (running || calm) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const still = () => {
      for (let i = 0; i < 60; i++) frame(t0 + 4000 + i * 16);
    };

    size();
    still();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(cv);
    const onResize = () => {
      size();
      if (!running) still();
    };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    };
    addEventListener("resize", onResize);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      stop();
      io.disconnect();
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none ${className}`} />;
}
