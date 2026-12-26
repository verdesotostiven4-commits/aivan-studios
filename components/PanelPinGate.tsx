"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Wordmark from "./Wordmark";
import { Icon } from "./PanelControls";

type Props = {
  loading: boolean;
  linkReady: boolean;
  signedOut: boolean;
  message: string;
  unlock: (pin: string) => Promise<string | null>;
};

export default function PanelPinGate({loading,linkReady,signedOut,message,unlock}:Props) {
  const [pin,setPin]=useState("");
  const [checking,setChecking]=useState(false);
  const [error,setError]=useState("");
  const field=useRef<HTMLInputElement>(null);
  const pending=useRef(false);

  useEffect(()=>{
    if(linkReady) field.current?.focus({preventScroll:true});
  },[linkReady]);

  async function enter(value:string) {
    if(pending.current || !/^[0-9]{4}$/.test(value)) return;
    pending.current=true;
    setChecking(true);setError("");
    try {
      const issue=await unlock(value);
      if(issue) {setError(issue);setPin("");}
    } catch {
      setError("No pudimos verificar el acceso. Inténtalo nuevamente.");setPin("");
    } finally {
      pending.current=false;setChecking(false);
      requestAnimationFrame(()=>field.current?.focus({preventScroll:true}));
    }
  }

  function change(value:string) {
    const digits=value.replace(/[^0-9]/g,"").slice(0,4);
    setPin(digits);setError("");
    if(digits.length===4) void enter(digits);
  }

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void enter(pin);
  }

  return <main className="aq-gate aq-pin-gate" id="main-content">
    <section aria-labelledby="aq-pin-heading" className="aq-pin-card">
      <Wordmark light/>
      <div className="aq-pin-lock"><Icon name="lock" size={25}/></div>
      <h1 id="aq-pin-heading">{loading ? "Acceso privado" : signedOut ? "Sesión cerrada" : "Acceso al panel"}</h1>
      {loading ? <p role="status">Comprobando sesión…</p> : linkReady ? <>
        <p>Introduce el PIN del equipo para continuar.</p>
        <form className="aq-pin-form" onSubmit={submit}>
          <label htmlFor="aq-team-pin" className="aq-pin-label">PIN de acceso</label>
          <div className={"aq-pin-input"+(error?" aq-pin-invalid":"")} aria-busy={checking}>
            <div className="aq-pin-cells" aria-hidden="true">
              {[0,1,2,3].map(i=><span key={i} data-filled={i<pin.length} data-active={i===pin.length && !checking}>{i<pin.length ? "•" : ""}</span>)}
            </div>
            <input ref={field} id="aq-team-pin" type="password" inputMode="numeric" autoComplete="off"
              enterKeyHint="go" pattern="[0-9]{4}" maxLength={4} value={pin} disabled={checking}
              onChange={e=>change(e.target.value)} aria-label="PIN de cuatro dígitos"
              aria-invalid={Boolean(error)} aria-describedby="aq-pin-feedback"/>
          </div>
          <div className="aq-pin-feedback" id="aq-pin-feedback" role="status" aria-live="polite">
            {error || (checking ? "Verificando acceso…" : "Introduce los cuatro dígitos.")}
          </div>
          <button type="submit" disabled={checking || pin.length!==4} className="aq-pin-enter">
            {checking ? "Verificando…" : "Entrar al panel"}<Icon name="right" size={18}/>
          </button>
        </form>
      </> : <p role="status">{message || (signedOut
          ? "Para volver a entrar, abre el enlace privado del equipo e introduce el PIN."
          : "Abre el enlace privado que compartió el equipo para introducir el PIN.")}</p>}
      <a className="aq-pin-home" href="/"><Icon name="back" size={16}/>Volver al sitio</a>
    </section>
  </main>;
}
