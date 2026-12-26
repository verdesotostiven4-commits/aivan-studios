"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { labels, offline, readDetails } from "@/lib/first-contact";
import { EndSession, Icon, ServiceFolder, Status, StatusPicker, statusLabels } from "./PanelControls";
import Wordmark from "./Wordmark";

type Lead = {
  id: string; business_name: string; industry: string | null; product_focus: string | null; goal: string | null;
  challenge: string | null; service: string; budget: string | null; networks: string[]; contact_name: string;
  email: string | null; phone: string | null; city: string | null; website: string | null; status: string;
  last_contacted_at: string | null; created_at: string; updated_at: string;
};
type Note = { id: string; lead_id: string; body: string; author_email: string | null; created_at: string };

const serviceLabels: Record<string,string> = { aibrand:"AIBRAND", aimark:"AIMARK", aiprod:"AIPROD", aipacks:"AIPACKS", "no-se":"Por definir" };


const date = new Intl.DateTimeFormat("es-EC", {day:"numeric", month:"short", year:"numeric"});
const shortDate = new Intl.DateTimeFormat("es-EC", {day:"numeric", month:"short"});
const hour = new Intl.DateTimeFormat("es-EC", {hour:"2-digit", minute:"2-digit",hourCycle:"h23"});
const formatDate = (value:string) => date.format(new Date(value)) + " · " + hour.format(new Date(value));
function when(value:string) {
  const d = new Date(value);
  return d.toDateString() === new Date().toDateString() ? hour.format(d) : shortDate.format(d);
}
const normalize = (text:string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();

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


type Pair = [string, string | null];
function AnswerGroup({title,rows}:{title:string;rows:Pair[]}) {
  return <details open className="aq-group">
    <summary>{title}<Icon name="down"/></summary>
    <dl>
      {rows.map(([question,answer])=>
        <div key={question}><dt>{question}</dt><dd>{answer || "Sin respuesta"}</dd></div>
      )}
    </dl>
  </details>;
}

function ClientAnswers({lead}:{lead:Lead}) {
  const info = readDetails(lead.challenge,lead.goal);
  if (!info) return <AnswerGroup title="Solicitud" rows={[
    ["¿A qué se dedica?",lead.industry],["¿Qué quiere impulsar?",lead.product_focus],
    ["Reto principal",lead.challenge],["Objetivo",lead.goal],["Presupuesto",lead.budget],
    ["Ciudad",lead.city],["Redes",lead.networks?.join(", ")],["Web o red",lead.website]
  ]}/>;
  return <>
    <AnswerGroup title="Objetivos" rows={[
      [labels.area,info.area], [labels.challenge,info.challenge], [labels.goal,info.goal],
      [labels.productFocus,lead.product_focus], [labels.competitors,info.competitors]
    ]}/>
    <AnswerGroup title="Negocio" rows={[
      [labels.businessName,lead.business_name],[labels.industry,lead.industry],
      [labels.value,info.value],[labels.difference,info.difference]
    ]}/>
    <AnswerGroup title="Presencia" rows={[
      [labels.island,lead.city],[labels.location,info.location],
      [labels.networks,info.networks],[labels.website,lead.website || offline]
    ]}/>
  </>;
}

type Payload = { op: "open" | "close" | "list" | "status" | "notes" | "add"; access?: string; id?: string; status?: string; note?: string };
type Result = { ok: boolean; leads?: Lead[]; notes?: Note[]; note?: Note; lead?: Partial<Lead> };
class NoAccess extends Error {}

// Only the separate visual test branch. No network or customer data.
const rows:Lead[] = [
 ["Brisa del Mar","Isabel Vargas","aiprod","revision","Santa Cruz"],
 ["Café de la Isla","Julián Torres","aibrand","nuevo","Floreana"],
 ["Horizonte","Vanessa López","aimark","contactado","Isabela"],
 ["Hotel Bahía del Pacifico y Restaurante Galápagos","Elena Montes","aipacks","reunion","San Cristóbal"],
 ["Estudio Marino","Santiago Castro","aimark","cliente","Santa Cruz"]
].map(([business_name,contact_name,service,status,city],i)=>({
 id:"sample-"+i,business_name,contact_name,service,status,city,
 networks:["instagram"],phone:"+12025550138",email:null,website:"@ejemplo",budget:null,last_contacted_at:null,
 created_at:new Date(Date.now()-i*86400000).toISOString(),updated_at:new Date().toISOString(),
 industry:"Organizamos excursiones en grupos pequeños y sesiones de fotografía en las islas.",
 product_focus:"Excursiones de un día",challenge:"Desafíos: Llegar a viajeros que aún no conocen las islas.\nPropuesta de valor: Recorridos guiados\nDiferencia: Grupos pequeños\nCompetidores: Agencias de turismo",
 goal:"Mejora: Queremos recibir más reservas a través de las redes.\nModalidad: Local abierto al público\nCanales: Instagram\nAyuda solicitada: Fotografía y producción de videos"
}));
let ended=false;
const notes:Note[]=[{id:"note-1",lead_id:"sample-0",body:"Confirmar el horario de la reunión y preparar dos propuestas de video.",author_email:"Equipo AIVAN",created_at:new Date().toISOString()}];
async function request(input:Payload):Promise<Result> {
 if(ended)throw new NoAccess();
 if(input.op==="close")ended=true;
 const lead=rows.find(l=>l.id===input.id);
 if(input.op==="status"&&lead&&input.status)lead.status=input.status;
 if(input.op==="add"&&lead&&input.note)notes.unshift({lead_id:lead.id,id:String(notes.length+1),body:input.note,created_at:new Date().toISOString(),author_email:"Equipo AIVAN"});
 return {ok:true,leads:rows.map(r=>({...r})),notes:notes.filter(n=>n.lead_id===input.id),note:notes[0],lead:lead?{...lead}:undefined};
}
type ErrorHandler = (error:unknown,message:string)=>void;

type RecordProps = {
  lead:Lead; draft:string; edit:(value:string)=>void; back:()=>void;
  update:(status:string)=>void; busy:boolean; setWriting:(active:boolean)=>void;
  failed:ErrorHandler; notice:(text:string)=>void;
};

function ClientRecord({lead,draft,edit,back,update,busy,setWriting,failed,notice}:RecordProps) {
  const [notes,setNotes]=useState<Note[] | null>(null);
  const [writing,setPosting]=useState(false);
  const [tab,setTab]=useState<"answers"|"notes">("answers");
  const [noteError,setNoteError]=useState(false);
  const seq=useRef(0);
  const pending=useRef(false);
  const card=useRef<HTMLElement>(null);
  useEffect(()=>{
    const view=card.current?.parentElement;
    if(view) view.scrollTop=0;
  },[tab]);
  const phone=whatsAppHref(lead.phone);
  const id=lead.id;
  const loadNotes=useCallback(async()=>{
    if (pending.current || document.hidden) return;
    const n=++seq.current;
    try {
      const result=await request({op:"notes",id});
      if (n===seq.current) {setNotes(result.notes || []); setNoteError(false);}
    } catch(e) {
      if(n!==seq.current) return;
      if(e instanceof NoAccess) failed(e,"");
      else setNoteError(true);
    }
  },[id,failed]);

  useEffect(()=>{
    void loadNotes();
    const timer=window.setInterval(loadNotes,30000);
    document.addEventListener("visibilitychange",loadNotes);
    return ()=>{
      seq.current++;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",loadNotes);
    };
  },[loadNotes]);

  async function saveNote(e:FormEvent) {
    e.preventDefault();
    if (!draft.trim() || busy || pending.current) return;
    pending.current=true;
    setWriting(true); setPosting(true);
    ++seq.current;
    try {
      const {note}=await request({op:"add",id,note:draft.trim()});
      if(!note || note.lead_id!==id) throw new Error();
      setNotes(current=>[note,...(current ?? [])]);
      edit("");
      notice("Nota guardada.");
    } catch(error) {
      failed(error,"No se pudo guardar la nota. Tu texto sigue aquí.");
    } finally {
      pending.current=false;
      setPosting(false); setWriting(false);
      void loadNotes();
    }
  }

  return <article ref={card} className="aq-card" aria-labelledby="aq-business">
    <div className="aq-back"><button type="button" onClick={back} disabled={busy}><Icon name="back"/>Solicitudes</button></div>
    <header className="aq-profile">
      <div className="aq-identity">
        <ServiceFolder service={lead.service}/>
        <div className="aq-business">
          <div className="aq-meta"><strong>{serviceLabels[lead.service] || "Por definir"}</strong>
            <time dateTime={lead.created_at}>{formatDate(lead.created_at)}</time>
          </div>
          <h2 id="aq-business">{lead.business_name}</h2>
        </div>
        <StatusPicker value={lead.status} onPick={update} disabled={busy}/>
      </div>
      <div className="aq-contact">
        <div className="aq-person">
          <span><Icon name="person" size={16}/>{lead.contact_name}</span>
          {lead.phone && <a href={"tel:"+lead.phone.replace(/[^+0-9]/g,"")}><Icon name="phone" size={16}/>{lead.phone}</a>}
          {lead.city && <span><Icon name="pin" size={16}/>{lead.city}</span>}
          {lead.email && <a href={"mailto:"+lead.email}>{lead.email}</a>}
          {lead.website && !readDetails(lead.challenge,lead.goal) &&
            <a href={externalHref(lead.website)} target="_blank" rel="noreferrer">Web o red social <Icon name="external" size={15}/></a>}
        </div>
        {phone ? <a href={phone} className="aq-wa" target="_blank" rel="noreferrer"><Icon name="whatsapp" size={19}/>Escribir por WhatsApp</a> :
          lead.phone && <small>Comprueba el código de país del teléfono.</small>}
      </div>
    </header>

    <div className="aq-switch" role="group" aria-label="Contenido de la solicitud">
      <button type="button" aria-pressed={tab==="answers"} onClick={()=>setTab("answers")}>
        <Icon name="answers"/>Respuestas</button>
      <button type="button" aria-pressed={tab==="notes"} onClick={()=>{setTab("notes");void loadNotes();}}>
        <Icon name="note"/>Notas del equipo{notes && notes.length>0 && <span>{notes.length}</span>}</button>
    </div>
    <div className="aq-content" key={tab}>
      {tab==="answers" ? <ClientAnswers lead={lead}/> :
        <section className="aq-notes" aria-label="Notas del equipo">
          <div className="aq-private"><Icon name="lock" size={17}/><p>Solo el equipo ve estas notas. No se envían al cliente.</p></div>
          <form onSubmit={saveNote}>
            <label htmlFor="aq-note">Nueva nota</label>
            <textarea id="aq-note" rows={3} value={draft} disabled={writing} maxLength={1200}
              onChange={e=>edit(e.target.value)} placeholder="Ej. Enviar la propuesta el viernes y confirmar la reunión."/>
            <div><small>{draft.length} / 1200</small>
              <button type="submit" className="aq-solid" disabled={busy || !draft.trim()}>{writing ? "Guardando…" : "Guardar nota"}</button>
            </div>
          </form>
          {noteError && <div role="alert">No se pudieron actualizar las notas. <button type="button" onClick={loadNotes}>Reintentar</button></div>}
          {!noteError && !notes && <p role="status">Cargando notas…</p>}
          {notes?.map(note=><article key={note.id}>
            <header><strong>{note.author_email || "Equipo AIVAN"}</strong>
              <time dateTime={note.created_at}>{formatDate(note.created_at)}</time></header>
            <p>{note.body}</p>
          </article>)}
        </section>}
    </div>
  </article>;
}

export default function PanelClient() {
  const [allowed,setAllowed]=useState<boolean|null>(null);
  const [signedOut,setSignedOut]=useState(false);
  const [leads,setLeads]=useState<Lead[]>([]);
  const [opened,setOpened]=useState<string|null>(null);
  const [pinned,setPinned]=useState<string|null>(null);
  const [compact,setCompact]=useState(false);
  const [drafts,setDrafts]=useState<Record<string,string>>({});
  const [filter,setFilter]=useState("todos");
  const [search,setSearch]=useState("");
  const [panelMessage,setPanelMessage]=useState("");
  const [saving,setSaving]=useState(false);
  const [syncing,setSyncing]=useState(false);
  const [notificationPermission,setNotificationPermission]=useState<NotificationPermission|"unsupported">("unsupported");
  const started=useRef(false);
  const closed=useRef(false);
  const pending=useRef(false);
  const revision=useRef(0);
  const newest=useRef<string|null|undefined>(undefined);
  const pane=useRef<HTMLDivElement>(null);
  const lastRow=useRef<HTMLButtonElement|null>(null);
  const query=normalize(search);
  const matching=leads.filter(row=>!query || [row.business_name,row.contact_name,row.phone,row.email,row.city,serviceLabels[row.service]]
    .some(v=>v && normalize(v).includes(query)));
  const counts:Record<string,number>={todos:matching.length};
  for(const row of matching) counts[row.status]=(counts[row.status] || 0)+1;
  const visible=matching.filter(row=>filter==="todos" || row.status===filter);
  const selected=visible.find(row=>row.id===opened) ?? (!compact ? (visible.find(row=>row.id===pinned) ?? visible[0]) : undefined);
  const selectedId=selected?.id;

  useEffect(()=>{
    const mq=window.matchMedia("(max-width: 860px)");
    const change=()=>setCompact(mq.matches);
    change();
    mq.addEventListener("change",change);
    return ()=>mq.removeEventListener("change",change);
  },[]);

  // Keep the same business in view when a new request comes in.
  useEffect(()=>{
    if (!compact) setPinned(selectedId ?? null);
  },[selectedId,compact,search,filter]);

  useEffect(()=>{
    if (pane.current) pane.current.scrollTop=0;
    if (opened && selectedId) pane.current?.focus({preventScroll:true});
  },[selectedId,opened]);

  useEffect(()=>{
    if(!panelMessage || !allowed) return;
    const timer=window.setTimeout(()=>setPanelMessage(""),4500);
    return ()=>window.clearTimeout(timer);
  },[panelMessage,allowed]);

  const clearPanel=useCallback(()=>{
    closed.current=true;
    setAllowed(false);setPanelMessage("");
    setLeads([]);setOpened(null);setPinned(null);setDrafts({});setSearch("");
  },[]);

  const failed=useCallback((error:unknown,message:string)=>{
    if (closed.current) return;
    if (error instanceof NoAccess) clearPanel();
    else { setAllowed(value=>value ?? false);setPanelMessage(message); }
  },[clearPanel]);

  const refresh=useCallback(async(manual=false)=>{
    if(closed.current || pending.current ) return;
    const version=revision.current;
    pending.current=true;
    if (manual) setSyncing(true);
    try {
      const result=await request({op:"list"});
      if(closed.current || revision.current!==version) return;
      if(!result.leads) throw new Error();
      const rows=result.leads;
      const first=rows[0];
      if(newest.current!==undefined && first && newest.current!==first.id) {
        setPanelMessage("Nueva solicitud de "+first.business_name+".");
        if("Notification" in window && Notification.permission==="granted") {
          try { new Notification("Nueva solicitud en AIVAN",{tag:"aivan-"+first.id}); } catch { /* Aviso dentro del panel */ }
        }
      } else if(manual) setPanelMessage("Lista actualizada.");
      newest.current=first?.id ?? null;
      setLeads(rows);setAllowed(true);
    } catch(e) {failed(e,"No se pudo actualizar la lista. Comprueba la conexión.");}
    finally {pending.current=false;setSyncing(false);}
  },[failed]);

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
    void request({op:"open",access}).then(()=>refresh()).catch(e => {
      failed(e, "No se pudo abrir el panel. Vuelve a usar el enlace privado.");
    });
  }, [clearPanel, failed, refresh]);


  useEffect(()=>{
    if (!allowed) return;
    const check=()=>{ if(!document.hidden) void refresh(); };
    const timer=window.setInterval(check,30000);
    document.addEventListener("visibilitychange",check);
    return ()=>{window.clearInterval(timer); document.removeEventListener("visibilitychange",check);};
  },[allowed,refresh]);

  async function updateStatus(status:string) {
    if (!selected || saving) return;
    setSaving(true); setPanelMessage("");
    try {
      const {lead}=await request({op:"status",id:selected.id,status});
      if(!lead || lead.id!==selected.id) throw new Error();
      if(closed.current) return;
      revision.current++;
      setLeads(current=>current.map(row=>row.id===selected.id ? {...row,...lead} : row));
      // Keep the open profile on screen even when its new status leaves the filter.
      if(filter!=="todos" && filter!==status) setFilter("todos");
      setOpened(selected.id);
      setPanelMessage("Estado actualizado a "+statusLabels[status]+".");
    } catch(e) {failed(e,"No pudimos actualizar el estado. Inténtalo de nuevo.");}
    finally {setSaving(false);}
  }

  async function signOut() {
    setSaving(true);
    try {await request({op:"close"});clearPanel();setSignedOut(true);}
    catch(e) {failed(e,"No se pudo cerrar la sesión. Vuelve a intentarlo.");}
    finally {setSaving(false);}
  }

  async function notifications() {
    if(!("Notification" in window)) return;
    try {
      const result=await Notification.requestPermission();
      setNotificationPermission(result);
      setPanelMessage(result==="granted" ? "Avisos activados mientras el panel esté abierto." :
        "Los avisos no se activaron. Puedes habilitarlos en tu navegador.");
    } catch {setPanelMessage("No se pudieron activar los avisos del navegador.");}
  }

  function back() {
    setOpened(null);
    requestAnimationFrame(()=>lastRow.current?.focus({preventScroll:true}));
  }

  if (!allowed) return <main className="aq-gate" id="main-content">
    <section>
      <Wordmark/>
      {allowed===null ? <p role="status">Abriendo el panel…</p> : <>
        <h1>{signedOut ? "Sesión cerrada" : "Acceso privado"}</h1>
        <p role="status">{panelMessage || (signedOut
          ? "Para volver a entrar, abre de nuevo el enlace privado del equipo."
          : "Abre el enlace privado del equipo para consultar las solicitudes.")}</p>
        <a href="/"><Icon name="back" size={16}/>Volver al sitio</a>
      </>}
    </section>
  </main>;

  return <div className="aq-app">
    <header className="aq-bar">
      <div className="aq-brand"><a href="/" target="_blank" rel="noreferrer" aria-label="Ver sitio de AIVAN STUDIOS"><Wordmark light/></a>
        <span>Panel interno</span></div>
      <div className="aq-tools">
        {notificationPermission==="default" && <button type="button" aria-label="Activar avisos" title="Activar avisos" onClick={notifications}>
          <Icon name="bell"/><span>Activar avisos</span></button>}
        {notificationPermission==="granted" && <span role="img" aria-label="Avisos activos" title="Avisos activos" className="aq-bell">
          <Icon name="bell"/><span>Avisos activos</span></span>}
        <a href="/" target="_blank" rel="noreferrer">Ver sitio<Icon name="external" size={16}/></a>
        <EndSession end={signOut} disabled={saving} draft={Object.values(drafts).some(t=>t.trim())}/>
      </div>
    </header>
    <main id="main-content" className={"aq-workspace"+(opened && selected ? " aq-open":"")}>
      <section className="aq-index" aria-label="Lista de solicitudes">
        <header>
          <h1>Solicitudes <span>{visible.length}</span></h1>
          <div className="aq-search">
            <Icon name="search" size={19}/>
            <input type="search" placeholder="Buscar negocio, contacto o lugar" aria-label="Buscar solicitudes"
              value={search} onChange={e=>{setSearch(e.target.value);setOpened(null);setPinned(null);}}/>
            {search && <button aria-label="Limpiar búsqueda" type="button" onClick={()=>{setSearch("");setOpened(null);setPinned(null);}}><Icon name="x"/></button>}
          </div>
          <div className="aq-filters">
            <StatusPicker counts={counts} value={filter} disabled={saving} onPick={value=>{setFilter(value);setOpened(null);setPinned(null);}}/>
            <button type="button" className="aq-refresh" aria-label="Actualizar lista" title="Actualizar lista" disabled={syncing||saving} aria-busy={syncing} onClick={()=>refresh(true)}><Icon name="refresh"/></button>
          </div>
        </header>
        <div className="aq-rows">
          {!visible.length && <div className="aq-empty"><Icon name="inbox" size={27}/>
            <strong>{leads.length ? "Sin coincidencias" : "Aún no hay solicitudes"}</strong>
            {leads.length ? <button type="button" onClick={()=>{setSearch("");setFilter("todos");setOpened(null);}}>Ver todas las solicitudes</button> :
              <p>Las nuevas solicitudes aparecerán aquí.</p>}
          </div>}
          {visible.map(row=><button type="button" className="aq-row" key={row.id} disabled={saving}
            aria-current={selectedId===row.id ? "true" : undefined}
            onClick={event=>{lastRow.current=event.currentTarget;setOpened(row.id);}}>
            <span className="aq-initial" data-kind={row.service}>{row.business_name.slice(0,2).toUpperCase()}</span>
            <span className="aq-item">
              <span><strong>{row.business_name}</strong><time dateTime={row.created_at} title={formatDate(row.created_at)}>{when(row.created_at)}</time></span>
              <span className="aq-contact-name">{row.contact_name}</span>
              <span><Status value={row.status}/><small>{serviceLabels[row.service] || "Por definir"}</small></span>
            </span>
            <Icon name="right" size={16}/>
          </button>)}
        </div>
      </section>
      <div className="aq-view" ref={pane} tabIndex={-1} role="region" aria-label="Detalle de la solicitud">
        {selected ? <ClientRecord key={selected.id} lead={selected} back={back}
          draft={drafts[selected.id] || ""} edit={value=>setDrafts(current=>({...current,[selected.id]:value}))}
          busy={saving} setWriting={setSaving} failed={failed} notice={setPanelMessage} update={updateStatus}/> :
          <div className="aq-empty"><ServiceFolder service="aipacks"/><strong>Detalle de la solicitud</strong>
            <p>Selecciona un negocio para ver sus respuestas y las notas del equipo.</p></div>}
      </div>
    </main>
    {panelMessage && <div role="status" className="aq-toast">{panelMessage}
      <button type="button" aria-label="Cerrar aviso" onClick={()=>setPanelMessage("")}><Icon name="x" size={17}/></button>
    </div>}
  </div>;
}
