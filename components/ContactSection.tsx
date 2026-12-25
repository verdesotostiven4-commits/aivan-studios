import BriefForm from "./BriefForm";

type Props = { whatsappHref: string; emailHref: string; email: string; phone: string };

export default function ContactSection({ whatsappHref, emailHref, email, phone }: Props) {
  return (
    <section className="av-contact av-spectrum" id="contacto" aria-labelledby="av-contact-heading">
      <div id="brief">
        <header className="av-question-intro">
          <p className="micro-label">AIVAN STUDIOS</p>
          <h2 id="av-contact-heading">Primer acercamiento</h2>
          <p>Queremos conocer mejor tu negocio, cómo funciona y qué te gustaría mejorar. Tus respuestas nos permitirán revisar tu situación y llegar a nuestra primera sesión con un diagnóstico y propuestas más acertadas.</p>
        </header>
        <BriefForm />
      </div>
      <nav className="av-social" aria-label="Contacta a AIVAN STUDIOS">
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.7 17.2A10 10 0 1 1 7 20.6L2 22z"/><path fill="currentColor" stroke="none" d="M7 6.6c.6-.6 1.9-.7 2.3.1l1 2.2c.3.7-.7 1.4-1 1.9.7 1.7 2.1 3 3.9 3.8l1.2-1.4c.4-.4.8-.3 1.3-.1l2.1 1.1c.9.5.4 1.9-.4 2.7-1.1 1-2.6 1-4.6.1C9.5 15.6 6 12.1 6 9c0-1 .5-1.9 1-2.4Z"/></svg>
          <span><strong>WhatsApp</strong>{phone}</span>
        </a>
        <a href="https://www.instagram.com/aivan_studios/" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.5"/><circle cx="18" cy="6" r=".65" fill="currentColor"/></svg>
          <span><strong>Instagram</strong>@aivan_studios</span>
        </a>
        <a href={emailHref}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
          <span><strong>Correo</strong>{email}</span>
        </a>
      </nav>
    </section>
  );
}
