import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./cinematic-hero.css";
import "./portfolio-services.css";
import "./aivan-refinements.css";
import "./aivan-orbital.css";
import "./aivan-orbital-original.css";
import "./aivan-interaction-polish.css";
import "./contact-editorial.css";
import "./contact-brief-integration.css";
import "./aipack-plans.css";
import "./aivan-queued-improvements.css";
import "./aivan-branding.css";
import "./aivan-brief-picker.css";
import "./footer-video.css";
import "./crm-panel-polish.css";
import "./aivan-media-integration.css";
import "./aivan-content-corrections.css";
import "./aivan-editorial-qa.css";
import "./aivan-authentic-media.css";
import "./aivan-media-final.css";
import "./aivan-gallery-modal-polish.css";
import "./aivan-team-portrait-polish.css";
import "./aivan-service-images-approved.css";
import "./aivan-footer-final.css";
import "./aivan-hero-2026.css";
import "./aivan-textual-alignment.css";
import "./aivan-pdf-final.css";
import "./aivan-aipacks-method-footer-v2.css";
import "./aivan-studio.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://aivan-studios.vercel.app"),
  title: {
    default: "AIVAN STUDIOS — Dirección creativa para marcas que quieren crecer",
    template: "%s — AIVAN STUDIOS",
  },
  description:
    "Estudio creativo de Galápagos que une branding, estrategia de marketing y producción audiovisual para construir marcas con dirección.",
  keywords: ["AIVAN Studios", "branding Galápagos", "marketing Galápagos", "producción audiovisual", "estudio creativo"],
  alternates: { canonical: "/" },
  authors: [{ name: "AIVAN STUDIOS" }],
  creator: "AIVAN STUDIOS",
  publisher: "AIVAN STUDIOS",
  category: "Creative studio",
  openGraph: {
    title: "AIVAN STUDIOS",
    description: "Branding, estrategia y producción audiovisual con una sola dirección.",
    type: "website",
    locale: "es_EC",
    siteName: "AIVAN STUDIOS",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "AIVAN STUDIOS",
    description: "Branding, estrategia y producción audiovisual con una sola dirección.",
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f4f3ef",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <a className="skip-link" href="#main-content">Saltar al contenido</a>
        {children}
      </body>
    </html>
  );
}
