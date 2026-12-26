// File: src/pages/landing/LandingFx.jsx
// Shared effects layer for Landing (navy), Programs (forest) and Contact (burgundy).
// Smooth palette-bound scroll shades, parallax offset, cursor-following card glow,
// and lazy-loaded 3D architectural book structures (BooksScene3D).
import { Component, Suspense, lazy, useEffect, useRef } from "react";
import { fxCss } from "./fxStyles";

const BooksScene3D = lazy(() => import("./BooksScene3D"));

class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const SHADE_SETS = {
  navy: [
    [251, 248, 242],
    [255, 248, 234],
    [247, 236, 211],
    [235, 236, 243],
    [255, 248, 234],
  ],
  forest: [
    [246, 248, 243],
    [241, 246, 239],
    [236, 239, 224],
    [229, 237, 233],
    [245, 247, 240],
  ],
  burgundy: [
    [252, 248, 245],
    [251, 243, 238],
    [244, 231, 222],
    [239, 229, 232],
    [251, 244, 239],
  ],
};

const CARDS = [
  ".rp-bcard", ".rp-tile", ".rp-portal", ".rp-stat", ".rp-step",
  ".pg-hero-card", ".pg-course-card", ".pg-explore-point", ".pg-highlight",
  ".ct-hub", ".ct-support-card", ".ct-form-card",
].join(",");

export default function LandingFx({ theme = "navy" }) {
  const ref = useRef(null);

  useEffect(() => {
    const layer = ref.current;
    const page = layer?.parentElement;
    if (!layer || !page) return undefined;
    const shades = SHADE_SETS[theme] || SHADE_SETS.navy;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    let lastRgb = "";
    let lastY = "";

    const measureScroll = () => {
      maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureScroll) : null;
    if (ro) ro.observe(document.body);

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
        const at = p * (shades.length - 1);
        const i = Math.min(Math.floor(at), shades.length - 2);
        const rgb = shades[i].map((c, k) => Math.round(c + (shades[i + 1][k] - c) * (at - i))).join(",");
        if (rgb !== lastRgb) {
          lastRgb = rgb;
          layer.style.backgroundColor = `rgb(${rgb})`;
        }
        if (!still) {
          const y = Math.min(window.scrollY, 900).toFixed(0);
          if (y !== lastY) {
            lastY = y;
            page.style.setProperty("--fx-y", y);
          }
        }
      });
    };

    let pRaf = 0;
    let lastEvent = null;
    const onPointer = (e) => {
      lastEvent = e;
      if (pRaf) return;
      pRaf = requestAnimationFrame(() => {
        pRaf = 0;
        const ev = lastEvent;
        if (!ev) return;
        const card = ev.target?.closest?.(CARDS);
        if (!card) return;
        let light = card.querySelector(":scope > fx-light");
        if (!light) {
          light = document.createElement("fx-light");
          light.setAttribute("aria-hidden", "true");
          card.appendChild(light);
        }
        const r = card.getBoundingClientRect();
        light.style.setProperty("--lx", `${((ev.clientX - r.left) / r.width) * 100}%`);
        light.style.setProperty("--ly", `${((ev.clientY - r.top) / r.height) * 100}%`);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureScroll, { passive: true });
    page.addEventListener("pointermove", onPointer, { passive: true });
    page.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pRaf);
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureScroll);
      page.removeEventListener("pointermove", onPointer);
      page.removeEventListener("pointerdown", onPointer);
      page.querySelectorAll("fx-light").forEach((n) => n.remove());
    };
  }, [theme]);

  return (
    <>
      <style>{fxCss}</style>
      <div ref={ref} className="fx-bg" aria-hidden="true" style={{ pointerEvents: "none" }}>
        <Safe>
          <Suspense fallback={null}>
            <BooksScene3D theme={theme} />
          </Suspense>
        </Safe>
      </div>
    </>
  );
}
