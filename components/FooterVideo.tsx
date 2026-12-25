import BrandAsset from "./BrandAsset";
import Wordmark from "./Wordmark";

export default function FooterVideo() {
  return (
    <section className="av-credits" aria-label="AIVAN STUDIOS y créditos creativos">
      <a href="#inicio" aria-label="Volver al inicio de AIVAN STUDIOS"><Wordmark light /></a>
      <div><span>Creado por</span><BrandAsset brand="kiubo" /></div>
      <div><span>Identidad creativa</span><BrandAsset brand="bystiven" /></div>
    </section>
  );
}
