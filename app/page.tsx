import localFont from "next/font/local";
import HomeMotion from "@/components/HomeMotion";
import SiteHeader from "@/components/SiteHeader";
import CinematicHero from "@/components/CinematicHero";
import ContactSection from "@/components/ContactSection";
import PortfolioShowcase from "@/components/PortfolioShowcase";
import ServiceExplorer from "@/components/ServiceExplorer";
import AipackPlans from "@/components/AipackPlans";
import FooterVideo from "@/components/FooterVideo";
import { BridgeSequence, FlipFadeWord, StatementMaskReveal } from "@/components/BrandMotion";

// Subconjunto de Bumbbled para las expresiones de la marca y el cierre.
const accent = localFont({
  src: "./fonts/Bumbbled-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--av-script",
});

const processSteps = [
  ["01", "Nos reunimos", "Conocemos tu negocio y te proponemos cómo mejorarlo."],
  ["02", "Creamos contigo", "Apruebas el plan de trabajo y producimos tu contenido o piezas gráficas, con tu revisión antes de la entrega."],
  ["03", "Entregamos", "Recibes tu proyecto terminado o lo publicamos, según lo que contrates. Si deseas continuar, te acompañamos en cada paso."],
];

export default function Home() {
  const whatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "593990601620").replace(/\D/g, "");
  const phone = whatsapp.replace(/^(593)([0-9]{2})([0-9]{3})([0-9]{4})$/, "$1 $2 $3 $4");
  const contactEmail = "aivanstudiosgps@gmail.com";
  const whatsappHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent("Hola AIVAN, vi su web y quiero conversar sobre mi negocio.")}`;
  const emailHref = `mailto:${contactEmail}?subject=${encodeURIComponent("Consulta desde la web de AIVAN STUDIOS")}`;

  return (
    <main id="main-content" className={accent.variable}>
      <HomeMotion />
      <SiteHeader />

      <CinematicHero />

      <section className="av-story" id="aivan" aria-labelledby="av-story-title">
        <div className="av-wrap" data-reveal>
          <p className="micro-label">QUÉ ES AIVAN</p>
          <h2 id="av-story-title">No solo creamos.<br /><span className="av-ink">Damos dirección</span> a tu negocio.</h2>
          <p className="av-story-body">AIVAN surgió en Galápagos al ver negocios muy buenos a los que les costaba comunicar lo que ofrecen. Te ayudamos a decirlo con claridad y a saber hacia dónde ir.</p>
          <a className="av-link" href="#proceso">Conoce cómo trabajamos <span aria-hidden="true">↗</span></a>
          <ul className="av-values" aria-label="Pilares de AIVAN">
            {["Estrategia", "Creatividad", "Producción", "Resultados"].map(value => <li key={value}>{value}</li>)}
          </ul>
        </div>
      </section>

      <section className="av-services" id="servicios" aria-labelledby="av-services-title">
        <div className="av-wrap">
          <div data-reveal>
            <p className="micro-label">CÓMO TE PODEMOS AYUDAR</p>
            <h2 id="av-services-title">Tres especialidades.<br />Una sola dirección.</h2>
          </div>
          <ServiceExplorer />
        </div>
      </section>

      <section className="av-packs" id="aipacks" aria-label="AIPACKS, acompañamiento integral">
        <AipackPlans />
      </section>

      <section className="av-bridge av-spectrum" aria-label="De la marca al resultado">
        <BridgeSequence />
      </section>

      <section className="process-section" id="proceso">
        <div className="section-intro" data-reveal>
          <div><p className="micro-label">CÓMO TRABAJAMOS</p><h2>Trabajar con nosotros es simple.<br />Te guiamos en cada paso.</h2></div>
          <div className="process-intro-copy"><p>Cada proyecto sigue un proceso claro. Conocemos tu negocio, identificamos qué necesita mejorar y desarrollamos soluciones que tienen una razón de ser.</p></div>
        </div>
        <div className="process-rail" data-reveal>
          {processSteps.map(([n, title, copy]) => <article key={n}><span className="process-number">{n}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}
        </div>
        <div className="statement method-reveal-embed" data-reveal>
          <div className="statement-inner">
            <StatementMaskReveal />
          </div>
        </div>
        <div className="method-takeaways" data-reveal>
          <p>Más publicaciones no corrigen una marca poco clara, una mala experiencia de compra o una oferta que no comunica su valor.</p>
          <p>Por eso, antes de crear, identificamos qué mejorar y cómo integrar branding, marketing y producción audiovisual con un objetivo común.</p>
        </div>
      </section>

      <PortfolioShowcase />

      <ContactSection whatsappHref={whatsappHref} emailHref={emailHref} email={contactEmail} phone={`+${phone}`} />

      <section className="av-signoff">
        <div className="av-wrap">
          <p className="av-signoff-rotating-line"><span className="av-signoff-prefix">Para marcas que quieren</span><FlipFadeWord words={["crecer", "conectar", "evolucionar"]} /></p>
          <h2>La siguiente versión de tu marca puede empezar hoy.</h2>
        </div>
      </section>

      <FooterVideo />
      <footer className="av-legal">
        <a className="av-call" href={`tel:+${whatsapp}`} aria-label={`Llamar a Alexander al +${phone}`}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 16.9v2.3a2 2 0 0 1-2.2 2c-8.4-.9-15.1-7.6-16-16A2 2 0 0 1 4.8 3H7a2 2 0 0 1 2 1.7l.6 2.6a2 2 0 0 1-.5 2l-1 1a15 15 0 0 0 5.6 5.6l1-1a2 2 0 0 1 2-.5l2.6.6a2 2 0 0 1 1.7 1.9Z" /></svg>
          <span>Alexander</span><strong>+{phone}</strong>
        </a>
        <p>© {new Date().getFullYear()} AIVAN STUDIOS · Galápagos, Ecuador.</p>
        <nav aria-label="Enlaces del pie">
          <a href="#servicios">Servicios</a><a href="#proceso">Cómo trabajamos</a>
          <a href="#contacto">Contacto</a><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a>
        </nav>
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </main>
  );
}
