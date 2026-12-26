"use client";

import { useId, useRef, useState } from "react";

const paths = {
  back: "M20 12H4m7-7-7 7 7 7",
  down: "m6 9 6 6 6-6",
  right: "m9 6 6 6-6 6",
  external: "M6 18 18 6M7 6h11v11",
  exit: "M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  x: "m6 6 12 12M6 18 18 6",
  check: "m4 12 5 5L20 6",
  filter: "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  inbox: "M3 13 6 5h12l3 8v6H3zM3 13h5l2 3h4l2-3h5",
  lock: "M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1Zm2 0V7a4 4 0 1 1 8 0v3m-4 4v2",
  bell: "M18 10a6 6 0 0 0-12 0c0 6-2.5 5-2.5 7h17C20.5 15 18 16 18 10ZM10 20a2.5 2.5 0 0 0 4 0M12 4V2",
  phone: "M4 3h4l2 5-2.5 2.3a16 16 0 0 0 6.2 6.2L16 14l5 2v4l-2 1C11 21 3 13 3 5Z",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  whatsapp: "M4 17a10 10 0 1 1 3 3l-5 1.5zM8 7c-2 1-1 4 2 7s6 4 7 2l.5-1.4-3-1.5-1.4 1.2a10 10 0 0 1-3.5-3.6l1.2-1.3-1.5-3Z",
  answers: "M5 3h10l4 4v14H5ZM9 8h2m-2 4h6m-6 4h6",
  note: "M4 4h16v11l-5 5H4ZM15 20v-5h5M8 8h8m-8 4h4",
  refresh: "M20 10a8 8 0 1 0-1 7m1-13v6h-6",
  aibrand: "M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.9 2.9m7 7 2.9 2.9M5.6 18.4l2.9-2.9m7-7 2.9-2.9",
  aimark: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5 0h.1",
  aiprod: "M3 6h12v12H3Zm12 4 6-3v10l-6-3Z",
  aipacks: "m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5",
};

export function Icon({name, size=18}: {name:keyof typeof paths; size?:number}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]}/>
  </svg>;
}

export function ServiceFolder({service}:{service:string}) {
  const icon = service === "aibrand" || service === "aimark" || service === "aiprod" ? service : "aipacks";
  return <span className="aq-folder" data-kind={icon} aria-hidden="true"><Icon name={icon} size={25}/></span>;
}

export const statusLabels: Record<string,string> = {
  nuevo:"Nuevo", revision:"En revisión", contactado:"Contactado", reunion:"Reunión",
  propuesta:"Propuesta", cliente:"Cliente", cerrado:"Cerrado", descartado:"Descartado",
};

export function Status({value}:{value:string}) {
  return <span className="aq-status" data-status={value}><i/>{statusLabels[value] ?? value}</span>;
}

type PickerProps = {
  value: string;
  counts?: Record<string, number>;
  disabled?: boolean;
  onPick: (key:string) => void;
};

export function StatusPicker({ value, counts, disabled, onPick }:PickerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [open,setOpen] = useState(false);
  const title = counts ? "Filtrar por estado" : "Cambiar estado";
  const options = counts ? {todos:"Todos los estados", ...statusLabels} : statusLabels;
  const label = options[value] ?? value;

  function show() {
    const node = dialog.current, button = trigger.current;
    if (!node || !button) return;
    const rect = button.getBoundingClientRect();
    // Desktop popover follows its trigger. Compact layouts use a bottom sheet.
    const width = 266;
    const left = counts ? rect.left : rect.right - width;
    const top = Math.min(rect.bottom + 6, Math.max(12,window.innerHeight - 425));
    node.style.setProperty("--picker-x", Math.max(12,Math.min(left,window.innerWidth-width-12))+"px");
    node.style.setProperty("--picker-y", top+"px");
    node.showModal();
    setOpen(true);
    node.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll:true});
  }

  return <>
    <button type="button" className={counts ? "aq-filter" : "aq-change"} ref={trigger}
      aria-label={title+", "+label} aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
      disabled={disabled} onClick={show}>
      {counts ? <><Icon name="filter"/>{label}</> : <Status value={value}/>}
      <Icon name="down" size={16}/>
    </button>
    <dialog ref={dialog} id={id} aria-label={title} className="aq-picker"
      onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget) dialog.current?.close();}}>
      <div>
        <div className="aq-pick-head"><strong>{title}</strong>
          <button type="button" aria-label="Cerrar opciones" onClick={()=>dialog.current?.close()}><Icon name="x"/></button>
        </div>
        <div className="aq-options">
          {Object.entries(options).map(([key,text])=>
            <button key={key} type="button" aria-pressed={value===key}
              onClick={()=>{dialog.current?.close(); if(key!==value) onPick(key);}}>
              <span data-status={key}><i/>{text}</span>
              {counts && <small>{counts[key] ?? 0}</small>}
              {key===value && <Icon name="check" size={17}/>}
            </button>
          )}
        </div>
      </div>
    </dialog>
  </>;
}

export function EndSession({end, disabled, draft}:{end:()=>void; disabled:boolean; draft:boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="aq-exit" type="button" aria-haspopup="dialog" disabled={disabled}
      onClick={()=>dialog.current?.showModal()}><Icon name="exit"/>Cerrar sesión</button>
    <dialog ref={dialog} className="aq-confirm" aria-labelledby="end-title" aria-describedby="end-details">
      <div>
        <Icon name="exit" size={24}/>
        <h2 id="end-title">¿Cerrar sesión?</h2>
        <p id="end-details">{draft && "Las notas sin guardar se perderán. "}Para volver a entrar en este dispositivo, abre el enlace privado del equipo e introduce el PIN.</p>
        <footer>
          <button type="button" onClick={()=>dialog.current?.close()}>Cancelar</button>
          <button type="button" className="aq-solid" onClick={()=>{dialog.current?.close();end();}}>Cerrar sesión</button>
        </footer>
      </div>
    </dialog>
  </>;
}
