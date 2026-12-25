"use client";

import { useState } from "react";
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
  const plan = index === null ? null : plans[index];
  return (
    <div className="av-wrap" data-reveal>
      <h2>AIPACKS</h2>
      <p>Integramos branding, marketing creativo y producción audiovisual en un solo plan para tu negocio.</p>
      <div className="av-pack-grid" role="group" aria-label="Elige un paquete para ver qué incluye">
        {plans.map((item, i) => (
          <button key={item.name} type="button" aria-expanded={index === i} aria-controls="av-includes"
            onClick={() => setIndex(index === i ? null : i)} data-pack={item.name}>
            <StudioFolder />
            <strong>{item.eyebrow}<span aria-hidden="true">{index === i ? "−" : "+"}</span></strong>
            <small>{i === 0 ? "14 días" : "Mensual"}</small>
          </button>
        ))}
      </div>
      <div id="av-includes" aria-live="polite" hidden={!plan}>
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
