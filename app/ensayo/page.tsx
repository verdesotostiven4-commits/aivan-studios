import { notFound } from "next/navigation";
import PanelClient from "@/components/PanelClient";
import "../panel/panel.css";

export default async function Page({searchParams}:{searchParams:Promise<{pantalla?:string}>}) {
 if(process.env.VERCEL_ENV!=="preview") notFound();
 const device=(await searchParams).pantalla;
 if(device==="movil")return <div style={{display:"flex",background:"#b3b5be",gap:"16px",padding:8}}>
 {[390,320,440].map(w=><iframe style={{flexShrink:0,border:"none"}} key={w} title={"Vista "+w} width={w} height={810} src="/ensayo"/>)}</div>;
 if(device==="tablet")return <iframe style={{border:0}} title="Vista 920" width={920} height={780} src="/ensayo"/>;
 return <PanelClient/>;
}
