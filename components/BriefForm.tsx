"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { areas, checkStep, empty, islands, labels, limits, locations, offline, platforms, steps, version, type Answers, type TextKey } from "@/lib/first-contact";

export default function BriefForm() {
  const [form, setForm] = useState(empty);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const previous = useRef({ step, done });
  const sending = useRef(false);
  const last = step === steps.length - 1;

  useEffect(() => {
    if (previous.current.step === step && previous.current.done === done) return;
    previous.current = { step, done };
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step, done]);

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    setForm(current => ({ ...current, [key]: value }));
    setMessage("");
  }

  function field(key: TextKey, label: string, multiline = false, hint?: string) {
    const props = { name: key, required: true, maxLength: limits[key], value: form[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(key, event.target.value) };
    return <label className="av-field">
      <span>{label}</span>
      {hint && <small>{hint}</small>}
      {multiline ? <textarea {...props} rows={2} /> :
        <input {...props} type={key === "phone" ? "tel" : "text"}
          autoComplete={key === "phone" ? "tel" : key === "name" ? "name" : key === "businessName" ? "organization" : "off"} />}
    </label>;
  }

  function choice(key: "island" | "location" | "area", options: string[]) {
    return <fieldset className="av-options">
      <legend>{labels[key]}</legend>
      <div>{options.map(option => <label key={option}>
        <input type="radio" name={key} checked={form[key] === option} value={option} onChange={() => update(key, option)} required />
        <span>{option}</span>
      </label>)}</div>
      {form[key] === "Otro" && field((key + "Other") as TextKey, key === "island" ? "Indica el lugar" : key === "location" ? "Cuéntanos cómo funciona" : "¿Qué ayuda necesitas?")}
    </fieldset>;
  }

  function network(option: string, enabled: boolean) {
    const next = form.networks.filter(n => n !== offline && n !== option);
    update("networks", !enabled ? next : option === offline ? [offline] : [...next, option]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const error = checkStep(form, step);
    if (error) { setMessage(error); return; }
    if (!last) { setMessage(""); setStep(step + 1); return; }
    sending.current = true;
    setBusy(true);
    setMessage("");
    try {
      const query = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = { page: location.origin + location.pathname, referrer: document.referrer.split(/[?#]/)[0] };
      for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) utm[key] = (query.get(key) || "").slice(0, 220);
      const response = await fetch("/api/brief", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, version, utm }), signal: AbortSignal.timeout(20000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        setMessage(result?.message || "No se confirmó el envío. Tus respuestas siguen aquí para reintentar.");
        return;
      }
      setDone(true);
      setForm(empty);
    } catch {
      setMessage("No pudimos confirmar el envío. Comprueba tu conexión y vuelve a intentarlo sin cerrar esta página.");
    } finally {
      setBusy(false);
      sending.current = false;
    }
  }

  return (
    <div ref={stage} tabIndex={-1} className="av-stage" aria-label={done ? "Solicitud recibida" : steps[step]}>
      {done ? <div role="status" className="av-thanks">
        <h3>Recibimos tus respuestas.</h3>
        <p>El equipo de AIVAN revisará tu solicitud y te escribirá por WhatsApp.</p>
        <button type="button" className="av-next" onClick={() => { setDone(false); setStep(0); }}>Enviar otra solicitud</button>
      </div> :
        <form onSubmit={submit} noValidate>
          <div className="av-progress" aria-live="polite">
            <h3>{steps[step]}</h3><span>Paso {step + 1} de {steps.length}</span>
            <progress value={step + 1} max={steps.length} aria-label="Progreso del formulario" />
          </div>
          <input type="text" name="companyWebsite" className="av-trap" aria-hidden="true" tabIndex={-1} autoComplete="off" value={form.companyWebsite} onChange={e => update("companyWebsite", e.target.value)} />
          <fieldset className="av-questions" key={step} disabled={busy} aria-label={steps[step]}>
            {step === 0 && <>
              {field("businessName", labels.businessName)}
              {field("industry", labels.industry, true)}
              {field("value", labels.value, true)}
              {field("difference", labels.difference, true)}
            </>}
            {step === 1 && <>
              {choice("island", islands)}
              {choice("location", locations)}
              <fieldset className="av-options">
                <legend>{labels.networks}</legend>
                <div>{platforms.map(n => <label key={n}>
                  <input type="checkbox" value={n} name="networks" checked={form.networks.includes(n)} onChange={e => network(n, e.target.checked)} />
                  <span>{n}</span>
                </label>)}</div>
              </fieldset>
              {!form.networks.includes(offline) && field("website", labels.website, true, "Si tienes varias cuentas, puedes escribirlas en el mismo espacio.")}
            </>}
            {step === 2 && <>
              {field("challenge", labels.challenge, true)}
              {field("goal", labels.goal, true)}
              {field("productFocus", labels.productFocus)}
              {field("competitors", labels.competitors)}
              {choice("area", areas)}
            </>}
            {step === 3 && <>
              {field("name", labels.name)}
              {field("phone", labels.phone, false, "Puedes usar tu número de Ecuador o incluir el código de tu país.")}
              <div className="av-consent">
                <input type="checkbox" id="av-accept" aria-label="He leído el aviso de privacidad y autorizo a AIVAN a usar estos datos para atender mi solicitud." required checked={form.privacyAccepted} onChange={e => update("privacyAccepted",e.target.checked)} />
                <span><label htmlFor="av-accept">He leído el </label><a href="/privacidad" target="_blank" rel="noopener noreferrer">aviso de privacidad</a><label htmlFor="av-accept"> y autorizo a AIVAN a usar estos datos para atender mi solicitud.</label></span>
              </div>
            </>}
          </fieldset>
          {message && <p className="av-error" role="alert">{message}</p>}
          <div className="av-controls">
            {step > 0 && <button type="button" disabled={busy} onClick={() => { setMessage(""); setStep(step - 1); }}>← Atrás</button>}
            <button className="av-next" disabled={busy} type="submit">{busy ? "Enviando…" : last ? "Enviar solicitud →" : "Continuar →"}</button>
          </div>
        </form>}
    </div>
  );
}
