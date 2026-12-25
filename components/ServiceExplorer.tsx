"use client";

import { useState } from "react";
import StudioFolder, { type SymbolName } from "./StudioFolder";

const departments: { id: string; name: string; services: [SymbolName, string, string][] }[] = [
  { id: "AIBRAND", name: "Branding y diseño", services: [
    ["star", "Identidad de marca", "Definimos tu logo, tus colores y la tipografía que identifica a tu negocio."],
    ["pen", "Diseños publicitarios", "Diseñamos piezas para anunciar tus productos, promociones y eventos."],
    ["pencil", "Ilustraciones personalizadas", "Creamos personajes e ilustraciones para tu marca o campaña."],
    ["poster", "Afiches técnicos", "Organizamos datos e instrucciones en afiches fáciles de consultar."],
    ["cube", "Modelado 3D", "Representamos productos y objetos en tres dimensiones."],
  ] },
  { id: "AIMARK", name: "Marketing creativo", services: [
    ["target", "Estrategia de contenido", "Planificamos temas, formatos y fechas según tus objetivos."],
    ["share", "Gestión de redes sociales", "Organizamos y publicamos el contenido de tus canales."],
    ["scan", "Diagnóstico de marca", "Revisamos cómo se presenta tu negocio y qué podrías mejorar."],
    ["funnel", "Asesoría estratégica", "Te ayudamos a decidir a quién dirigirte y qué comunicar primero."],
  ] },
  { id: "AIPROD", name: "Producción audiovisual", services: [
    ["video", "Producción de contenido", "Diseñamos el guion y grabamos las escenas de tu próxima pieza."],
    ["photo", "Fotografía profesional", "Fotografiamos tu equipo, tus espacios y tus productos."],
    ["screen", "Edición audiovisual", "Damos ritmo al material grabado con montaje, color y sonido."],
    ["motion", "Motion Graphics", "Animamos textos, logotipos y gráficos para explicar una idea."],
  ] },
];

export default function ServiceExplorer() {
  const [current, setCurrent] = useState(0);
  const active = departments[current];
  return (
    <div className="av-explorer" data-reveal>
      <div className="av-categories" role="group" aria-label="Elige una especialidad">
        {departments.map(({ id, name }, index) => (
          <button key={id} type="button" aria-pressed={index === current} aria-controls="service-detail"
            data-dept={id} onClick={() => setCurrent(index)}>
            <strong>{id}</strong><span>{name}</span>
          </button>
        ))}
      </div>
      <div id="service-detail" aria-live="polite" aria-atomic="true" data-dept={active.id}>
        <ul key={active.id} aria-label={active.name}>
          {active.services.map(([icon, title, text], i) => (
            <li key={icon} style={{ animationDelay: (i * 65) + "ms" }}>
              <StudioFolder icon={icon} /><h3>{title}</h3><p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
      <a className="av-link" href="#aipacks">¿Necesitas combinar servicios? Conoce AIPACKS <span aria-hidden="true">↓</span></a>
    </div>
  );
}
