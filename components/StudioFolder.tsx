import Wordmark from "./Wordmark";

const symbols = {
  star: <path d="M16 2v8m0 12v8M2 16h8m12 0h8M6 6l5 5m10 10 5 5M6 26l5-5m10-10 5-5"/>,
  pen: <><path d="M3 14a13 13 0 0 1 26 0M11 29l-2-9 7-10 7 10-2 9ZM16 11v8m-5 7h10"/><circle cx="16" cy="20" r="1.5"/><path d="M1 14h4M27 14h4M14 2h4"/></>,
  pencil: <path d="m4 28 2-7L24 3l5 5-18 18ZM6 21l5 5m9-19 5 5M9 23 22 10"/>,
  poster: <path d="M3 10h19v19H3zM10 10V3h19v19h-7"/>,
  cube: <path d="M16 2 29 9v14l-13 7-13-7V9Zm0 28V16M3 9l13 7 13-7"/>,
  target: <><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2" fill="currentColor"/></>,
  share: <><path d="m9 14 13-7M9 18l13 7"/>{[[6,16],[25,6],[25,26]].map(([x,y])=><circle key={y} cx={x} cy={y} r="3.5" fill="currentColor"/>)}</>,
  scan: <><circle cx="16" cy="16" r="2"/><path d="M10 21a8 8 0 1 1 11 1M3 16a13 13 0 0 0 13 13M6 8a13 13 0 0 1 22 14"/><circle cx="23" cy="27" r="1.8"/></>,
  funnel: <path d="M3 5h26l-3 5H6Zm6 9h14l-3 5h-8Zm5 9h4l-2 5Z" fill="currentColor"/>,
  video: <><rect x="2" y="7" width="19" height="18" rx="2" fill="currentColor"/><path d="m25 13 5-4v14l-5-4z" fill="currentColor"/></>,
  photo: <><path d="M3 9h6l3-5h8l3 5h6v18H3Z"/><circle cx="16" cy="17" r="6"/></>,
  screen: <><rect x="2" y="4" width="28" height="19" rx="2"/><path d="M16 23v5m-7 0h14"/></>,
  motion: <><rect x="5" y="10" width="22" height="17" rx="5"/><path d="M16 10V4M2 16v5m28-5v5M12 18v1m8-1v1"/><circle cx="16" cy="3" r="1"/></>,
};

export type SymbolName = keyof typeof symbols;

export default function StudioFolder({ icon }: { icon?: SymbolName }) {
  return (
    <span className="av-folder" aria-hidden="true">
      <span className="av-sheet" />
      <span className="av-cover">
        {icon ? <svg viewBox="0 0 32 32" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none">{symbols[icon]}</svg> : <Wordmark light />}
      </span>
    </span>
  );
}
