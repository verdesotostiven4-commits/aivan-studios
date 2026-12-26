"use client";

import { useRef, useState } from "react";
import StudioFolder from "./StudioFolder";

const plans = [
  {
    code: "01", name: "MINI", eyebrow: "AIPACK MINI", label: "Empieza con dirección.",
    ideal: "Para marcas que empiezan o quieren ordenar su imagen y sus redes.",
    includes: ["Estrategia de contenido", "1 reel", "2 diseños publicitarios", "Branding básico predeterminado", "Optimización de perfil", "Asesoría y orientación continua"],
  },
  {
    code: "02", name: "PRO", eyebrow: "AIPACK PRO", label: "Estrategia para crecer.",
    ideal: "Para negocios que ya publican y quieren comunicar mejor su valor.",
    includes: ["Estrategia de contenidos", "4 reels", "4 diseños de publicaciones", "Tarjeta digital tipo Link in Bio", "Branding predeterminado", "Optimización de perfil", "Asesoría y orientación continua"],
  },
  {
    code: "03", name: "ULTRA", eyebrow: "AIPACK ULTRA", label: "Una marca en movimiento.",
    ideal: "Para negocios que quieren delegar la gestión de redes y mantener una presencia constante.",
    includes: ["Estrategia básica de contenidos", "4 reels", "4 diseños de publicaciones", "Gestión mensual de redes sociales", "Recopilación y reutilización de clips existentes", "Optimización de perfil", "Asesoría y orientación continua"],
  },
] as const;

export default function AipackPlans() {
  const [index, setIndex] = useState<number | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const scrollRequest = useRef(0);
  const revealPlan = (next: number | null) => {
    // Invalidate any pending scroll when the user closes or changes the package.
    const request = ++scrollRequest.current;
    setIndex(next);
    if (next === null) return;

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (request !== scrollRequest.current) return;
        const details = detailsRef.current;
        const grid = gridRef.current;
        if (!details || !grid || details.hidden) return;

        const detailRect = details.getBoundingClientRect();
        const gridRect = grid.getBoundingClientRect();
        const viewport = window.visualViewport?.height ?? window.innerHeight;
        const viewportOffset = window.visualViewport?.offsetTop ?? 0;
        const header = Math.min(110, viewport * 0.2) + viewportOffset;
        const bottom = viewportOffset + viewport - 24;
        // The first part of the contents should be visible, while the last
        // folder row stays on screen so switching packages remains effortless.
        const usefulDetail = Math.min(205, viewport * 0.32, detailRect.height);
        const minimumFolderVisible = Math.min(105, viewport * 0.2);
        const visibleDetail = Math.max(0, Math.min(detailRect.bottom, bottom) - Math.max(detailRect.top, header));
        const folderVisible = gridRect.bottom > header + minimumFolderVisible && gridRect.top < bottom;
        const detailVisible = visibleDetail >= usefulDetail - 8;

        // Do nothing when the existing scroll position already works.
        if (detailVisible && folderVisible) return;

        let delta = 0;
        if (detailRect.top + usefulDetail > bottom) {
          delta = detailRect.top + usefulDetail - bottom;
        } else if (detailRect.top < header + 12) {
          delta = detailRect.top - (header + 12);
        }
        // If the user has scrolled past the folder controls, move back up.
        if (gridRect.bottom < header + minimumFolderVisible) {
          delta = Math.min(delta, gridRect.bottom - (header + minimumFolderVisible));
        }
        // Never scroll the folder controls completely off the top.
        if (delta > 0) {
          delta = Math.min(delta, Math.max(0, gridRect.bottom - (header + minimumFolderVisible)));
        }
        if (Math.abs(delta) < 8) return;
        window.scrollBy({
          top: delta,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      });
    });
  };
  const plan = index === null ? null : plans[index];
  return (
    <div className="av-wrap" data-reveal>
      <h2>AIPACKS</h2>
      <p>Integramos branding, marketing creativo y producción audiovisual en un solo plan para tu negocio.</p>
      <div ref={gridRef} className="av-pack-grid" role="group" aria-label="Elige un paquete para ver qué incluye">
        {plans.map((item, i) => (
          <button key={item.name} type="button" aria-expanded={index === i} aria-controls="av-includes"
            onClick={() => revealPlan(index === i ? null : i)} data-pack={item.name}>
            <StudioFolder />
            <strong>{item.eyebrow}<span aria-hidden="true">{index === i ? "−" : "+"}</span></strong>
            <small>{i === 0 ? "14 días" : "Mensual"}</small>
          </button>
        ))}
      </div>
      <div ref={detailsRef} id="av-includes" aria-live="polite" hidden={!plan} style={{ scrollMarginTop: 92 }}>
        {plan && <article key={plan.name}>
          <div>
            <p className="micro-label">{plan.eyebrow} · {index === 0 ? "14 DÍAS" : "MENSUAL"}</p>
            <h3>{plan.label}</h3><p>{plan.ideal}</p>
          </div>
          <div>
            <h4>¿Qué incluye?</h4>
            <ul>{plan.includes.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
          <a className="av-link" href="#brief">Consultar {plan.name} <span aria-hidden="true">↗</span></a>
          <small>Confirmamos el alcance, el calendario y el presupuesto contigo antes de empezar.</small>
        </article>}
      </div>
    </div>
  );
}
