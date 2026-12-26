"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { labels, offline, readDetails } from "@/lib/first-contact";
import Wordmark from "./Wordmark";

type Lead = {
  id: string; business_name: string; industry: string | null; product_focus: string | null; goal: string | null;
  challenge: string | null; service: string; budget: string | null; networks: string[]; contact_name: string;
  email: string | null; phone: string | null; city: string | null; website: string | null; status: string;
  last_contacted_at: string | null; created_at: string; updated_at: string;
};
type Note = { id: string; lead_id: string; body: string; author_email: string | null; created_at: string };

const statuses = ["nuevo", "revision", "contactado", "reunion", "propuesta", "cliente", "cerrado", "descartado"];
const statusLabels: Record<string,string> = { nuevo:"Nuevo", revision:"En revisión", contactado:"Contactado", reunion:"Reunión", propuesta:"Propuesta", cliente:"Cliente", cerrado:"Cerrado", descartado:"Descartado" };
const serviceLabels: Record<string,string> = { aibrand:"AIBRAND", aimark:"AIMARK", aiprod:"AIPROD", aipacks:"AIPACKS", "no-se":"Por definir" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-EC", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}
function externalHref(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

/** WhatsApp requires country code; assume Ecuador only for unprefixed local numbers. */
function whatsAppHref(raw: string | null): string | null {
  if (!raw) return null;
  const explicit = raw.trim().startsWith("+") || raw.trim().startsWith("00");
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith("09")) digits = `593${digits.slice(1)}`;
  else if (digits.length === 9 && digits.startsWith("9")) digits = `593${digits}`;
  else if (digits.startsWith("5930") && digits.length === 13) digits = `593${digits.slice(4)}`;
  if (!/^\d{8,15}$/.test(digits)) return null;
  if (!explicit && !(digits.startsWith("593") && digits.length === 12)) return null;
  return `https://wa.me/${digits}`;
}

function ClientAnswers({ lead }: { lead: Lead }) {
  const info = readDetails(lead.challenge, lead.goal);
  const rows = info ? [
    [labels.businessName, lead.business_name], [labels.industry, lead.industry],
    [labels.value, info.value], [labels.difference, info.difference],
    [labels.island, lead.city], [labels.location, info.location], [labels.networks, info.networks],
    [labels.website, lead.website || offline], [labels.challenge, info.challenge],
    [labels.goal, info.goal], [labels.productFocus, lead.product_focus],
    [labels.competitors, info.competitors], [labels.area, info.area],
  ] : [
    ["¿A qué se dedica?", lead.industry], ["¿Qué quiere impulsar?", lead.product_focus],
    ["Reto principal", lead.challenge], ["Objetivo", lead.goal], ["Presupuesto", lead.budget],
    ["Ciudad", lead.city], ["Redes", lead.networks?.join(", ")], ["Web o red", lead.website],
  ];
  return (
    <div className="detail-section av-detail">
      <h3>Contacto</h3>
      <dl>
        <div><dt>Nombre</dt><dd>{lead.contact_name}</dd></div>
        {lead.phone && <div><dt>WhatsApp</dt><dd>{lead.phone}</dd></div>}
        {lead.email && <div><dt>Correo</dt><dd>{lead.email}</dd></div>}
      </dl>
      <h3>Respuestas de la solicitud</h3>
      {rows.map(([question, answer]) => (
        <div className="brief-answer" key={question}><span>{question}</span><p>{answer || "Sin respuesta"}</p></div>
      ))}
    </div>
  );
}

type Payload = { op: "open" | "close" | "list" | "status" | "notes" | "add"; access?: string; id?: string; status?: string; note?: string };
type Result = { ok: boolean; leads?: Lead[]; notes?: Note[]; note?: Note; lead?: Partial<Lead> };
class NoAccess extends Error {}

async function request(input: Payload): Promise<Result> {
  const res = await fetch("/api/panel", {
    method: "POST", cache:"no-store", credentials:"same-origin", referrerPolicy:"same-origin",
    headers: {"Content-Type":"application/json","X-Aivan-Panel":"1"},
    body:JSON.stringify(input), signal:AbortSignal.timeout(16000),
  });
  if (res.status === 401 || res.status === 403) throw new NoAccess();
  if (!res.ok) throw new Error("No se completó la operación.");
  return res.json();
}

export default function PanelClient() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [filter, setFilter] = useState("todos");
  const [search, setSearch] = useState("");
  const [panelMessage, setPanelMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const started = useRef(false);
  const closed = useRef(false);
  const pending = useRef(false);
  const newest = useRef<string | null | undefined>(undefined);
  const notesSequence = useRef(0);
  const selected = leads.find((lead) => lead.id === selectedId) || null;
  const selectedWhatsAppHref = whatsAppHref(selected?.phone ?? null);

  const clearPanel = useCallback(() => {
    closed.current = true;
    notesSequence.current++;
    setAllowed(false); setLoading(false); setPanelMessage("");
    setLeads([]); setSelectedId(null); setNoteDraft(""); setNotes([]); setSearch("");
  }, []);

  const failed = useCallback((error: unknown, message: string) => {
    if (closed.current) return;
    if (error instanceof NoAccess) clearPanel();
    else setPanelMessage(message);
  }, [clearPanel]);

  const refresh = useCallback(async () => {
    if (closed.current || pending.current) return;
    pending.current = true;
    try {
      const result = await request({op:"list"});
      if (closed.current) return;
      if (!result.leads) throw new Error();
      const rows = result.leads;
      const first = rows[0];
      if (newest.current === undefined) {
        setSelectedId(first?.id ?? null);
      } else if (first && newest.current !== first.id) {
        setPanelMessage(`Nueva solicitud de ${first.business_name}.`);
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification("Nueva solicitud en AIVAN", {tag:"aivan-"+first.id}); } catch { /* El aviso dentro del panel sigue visible. */ }
        }
      }
      newest.current = first?.id ?? null;
      setLeads(rows); setAllowed(true);
    } catch (e) { failed(e,"No se pudo actualizar el panel. Comprueba la conexión."); }
    finally { pending.current = false; setLoading(false); }
  }, [failed]);

  // Pasting a team link in the same tab only changes the fragment.
  // Start a fresh session even if the previous one has been closed.
  useEffect(() => {
    const reopen = () => {
      if (new URLSearchParams(window.location.hash.slice(1)).has("acceso")) {
        window.location.reload();
      }
    };
    window.addEventListener("hashchange",reopen);
    return () => window.removeEventListener("hashchange",reopen);
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if ("Notification" in window) setNotificationPermission(Notification.permission);
    const hash = window.location.hash.slice(1);
    const access = new URLSearchParams(hash).get("acceso");
    if (access === null) { void refresh(); return; }
    window.history.replaceState(window.history.state,"",window.location.pathname);
    if (!access || !/^[a-f0-9]{64}$/.test(access)) { clearPanel(); return; }
    void request({op:"open",access}).then(refresh).catch(e => {
      setLoading(false);
      failed(e, "No se pudo abrir el panel. Vuelve a usar el enlace privado.");
    });
  }, [clearPanel, failed, refresh]);

  const loadNotes = useCallback(async (id:string) => {
    const seq = ++notesSequence.current;
    try {
      const result = await request({op:"notes",id});
      if (seq === notesSequence.current && !closed.current) setNotes(result.notes ?? []);
    } catch (e) { failed(e,"No se pudieron actualizar las notas."); }
  },[failed]);

  useEffect(() => {
    if (!allowed) return;
    setNotes([]);
    if (selectedId) void loadNotes(selectedId);
    const check = () => {
      if (closed.current || document.visibilityState === "hidden") return;
      void refresh();
      if (selectedId) void loadNotes(selectedId);
    };
    const timer = window.setInterval(check,30000);
    document.addEventListener("visibilitychange",check);
    return () => {
      notesSequence.current++;
      clearInterval(timer); document.removeEventListener("visibilitychange",check);
    };
  }, [allowed, selectedId, refresh, loadNotes]);

  async function updateStatus(status: string) {
    if (!selected || saving) return;
    setSaving(true); setPanelMessage("");
    try {
      const {lead} = await request({op:"status",id:selected.id,status});
      if (!lead || closed.current) return;
      setLeads(current => current.map(row => row.id === selected.id ? {...row, ...lead} : row));
      setPanelMessage(`Estado actualizado a ${statusLabels[status]}.`);
    } catch (e) { failed(e,"No pudimos actualizar el estado."); }
    finally { setSaving(false); }
  }

  async function addNote(event: FormEvent) {
    event.preventDefault();
    if (!selected || !noteDraft.trim() || saving) return;
    setSaving(true); setPanelMessage("");
    const seq = ++notesSequence.current;
    try {
      const {note} = await request({op:"add", id:selected.id, note:noteDraft.trim()});
      if (!note || closed.current) return;
      if (notesSequence.current === seq) {
        setNotes(current => [note,...current]); setNoteDraft("");
      }
      setPanelMessage("Nota guardada.");
    } catch (e) { failed(e,"No pudimos guardar la nota. Intenta nuevamente."); }
    finally { setSaving(false); }
  }

  async function signOut() {
    try { await request({op:"close"}); clearPanel(); }
    catch (e) { failed(e,"No se pudo cerrar la sesión. Vuelve a intentarlo."); }
  }

  async function requestNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      setPanelMessage("Este navegador no admite avisos del sistema.");
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    setPanelMessage(permission === "granted"
      ? "Avisos activados en este dispositivo mientras el panel esté abierto."
      : "Los avisos no fueron habilitados. El panel seguirá actualizándose cada 30 segundos mientras esté visible.");
  }



  const filtered = leads.filter((lead) => {
    const statusOk = filter === "todos" || lead.status === filter;
    const q = search.trim().toLowerCase();
    const searchOk = !q || [lead.business_name, lead.contact_name, lead.phone || "", lead.email || "", lead.city || "", lead.service].some((v) => v.toLowerCase().includes(q));
    return statusOk && searchOk;
  });


  if (allowed === null && loading) return <div className="panel-center" role="status">Abriendo el panel…</div>;
  if (!allowed) return (
    <div className="panel-center"><div className="panel-login">
      <Wordmark /><p className="micro-label">PANEL INTERNO</p>
      <h1>Acceso privado</h1>
      <p role="status">{panelMessage || "Abre el enlace privado del equipo para consultar las solicitudes."}</p>
      <a href="/">← Volver al sitio</a>
    </div></div>
  );

  return (
    <div className="crm-shell">
      <aside className="crm-sidebar">
        <a href="/"><Wordmark /></a>
        <nav aria-label="Panel AIVAN"><button className="active" aria-current="page">◉ <span>Solicitudes</span></button></nav>
        <div className="crm-user"><span>A</span><div><strong>Equipo AIVAN</strong><small>Sesión privada</small></div><button onClick={signOut} aria-label="Cerrar sesión" title="Cerrar sesión">↗</button></div>
      </aside>

      <main className="crm-main" id="main-content">
        <header className="crm-top"><div><p className="micro-label">AIVAN STUDIOS</p><h1>Solicitudes de clientes.</h1></div><div className="crm-top-actions">{notificationPermission === "default" && <button type="button" className="button button-quiet" onClick={requestNotifications}>Activar avisos</button>}{notificationPermission === "granted" && <span className="crm-live-indicator" title="Avisos activados"><i /> Avisos activos</span>}<a href="/" className="button button-quiet">Ver sitio ↗</a></div></header>{panelMessage && <p className="crm-notice" role="status" aria-live="polite">{panelMessage}</p>}
        <section className={`crm-workspace${selected ? " has-selection" : ""}`}>
          <div className="crm-list-pane">
            <div className="crm-filters"><input aria-label="Buscar solicitudes" placeholder="Buscar negocio, persona, teléfono o lugar…" value={search} onChange={(e) => setSearch(e.target.value)} /><select aria-label="Filtrar por estado" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="todos">Todos los estados</option>{statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></div>
            <div className="crm-list-head"><span>{filtered.length} {filtered.length === 1 ? "solicitud" : "solicitudes"}</span><small>Actualización cada 30 s</small></div>
            <div className="lead-list">
              {loading && <div className="crm-empty">Cargando…</div>}
              {!loading && filtered.length === 0 && <div className="crm-empty"><strong>No hay solicitudes aquí.</strong><span>Los nuevos mensajes aparecerán automáticamente.</span></div>}
              {filtered.map((lead) => <button key={lead.id} className={`lead-row${selectedId === lead.id ? " selected" : ""}`} onClick={() => { if (selectedId !== lead.id) setNoteDraft(""); setSelectedId(lead.id); }}><span className="lead-avatar">{lead.business_name.slice(0,2).toUpperCase()}</span><span className="lead-main"><strong>{lead.business_name}</strong><small>{lead.contact_name} · {serviceLabels[lead.service]}</small></span><span className={`status-pill status-${lead.status}`}>{statusLabels[lead.status]}</span><time>{formatDate(lead.created_at)}</time><b>›</b></button>)}
            </div>
          </div>

          <aside className="lead-detail" aria-label="Detalle de la solicitud">
            {!selected ? <div className="crm-empty"><strong>Selecciona una solicitud.</strong><span>Aquí verás todas las respuestas.</span></div> : <>
              <button type="button" className="detail-back" onClick={() => setSelectedId(null)}>← Volver a la lista</button><div className="detail-head"><div className="lead-avatar large">{selected.business_name.slice(0,2).toUpperCase()}</div><div><p className="micro-label">{serviceLabels[selected.service]}</p><h2>{selected.business_name}</h2><span>{selected.contact_name}</span></div></div>
              <div className="detail-status"><span>Estado</span><select aria-label="Estado de la solicitud" disabled={saving} value={selected.status} onChange={(e) => updateStatus(e.target.value)}>{statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></div>
              <div className="detail-actions">{selectedWhatsAppHref ? <a className="action-primary" href={selectedWhatsAppHref} target="_blank" rel="noopener noreferrer">Responder por WhatsApp ↗</a> : selected.phone ? <span className="contact-phone-warning">Revisa el número de WhatsApp: debe incluir un código de país válido.</span> : null}{selected.email && <a href={`mailto:${selected.email}`}>Enviar correo</a>}{selected.website && !readDetails(selected.challenge,selected.goal) && <a href={externalHref(selected.website)} target="_blank" rel="noreferrer">Abrir web / red ↗</a>}</div>
              <ClientAnswers lead={selected} />
              <div className="detail-section notes-section"><h3>Notas internas</h3><form onSubmit={addNote}><textarea disabled={saving} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Añade contexto para el equipo…" rows={3} maxLength={1200} /><button className="button button-dark" disabled={saving || !noteDraft.trim()}>Guardar nota</button></form>{notes.filter(note => note.lead_id === selected.id).map((note) => <article key={note.id}><p>{note.body}</p><small>{note.author_email || "AIVAN"} · {formatDate(note.created_at)}</small></article>)}</div>
            </>}
          </aside>
        </section>
      </main>
    </div>
  );
}
