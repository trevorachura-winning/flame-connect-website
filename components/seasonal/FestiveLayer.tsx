"use client";

import { useEffect, useRef, useState } from "react";
import { festiveOverride, isFestiveDate } from "../../lib/season";

/**
 * Light Christmas layer: marks <html data-festive> (used by the header ribbon
 * and the robot's hat) and draws a gentle snowfall. White flakes only show
 * against the navy sections, so reading areas stay clean. No snow for people
 * who prefer reduced motion; it pauses when the tab is hidden.
 */
export function FestiveLayer() {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const forced = festiveOverride(window.location.search);
    const active = forced ?? isFestiveDate();
    setOn(active);
    if (active) document.documentElement.setAttribute("data-festive", "");
    else document.documentElement.removeAttribute("data-festive");
    window.dispatchEvent(new Event("fc-festive"));
  }, []);

  useEffect(() => {
    if (!on) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0, h = 0, raf = 0, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type Flake = { x: number; y: number; r: number; vy: number; vx: number; a: number; p: number };
    let flakes: Flake[] = [];

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 640 ? 34 : w < 1100 ? 55 : 75;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.8 + Math.random() * 2.2, vy: 0.25 + Math.random() * 0.7,
        vx: -0.2 + Math.random() * 0.4, a: 0.35 + Math.random() * 0.5, p: Math.random() * Math.PI * 2,
      }));
    };

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.p += 0.01;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.p) * 0.3;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x > w + 4) f.x = -4; else if (f.x < -4) f.x = w + 4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVis = () => {
      running = !document.hidden;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [on]);

  if (!on) return null;
  return <canvas ref={ref} className="festive-snow" aria-hidden="true" />;
}
