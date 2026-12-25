// Shared by the form, the same-origin endpoint and the private detail view.
export const version = "primer-acercamiento-1";
export const steps = ["Tu negocio", "Presencia", "Objetivos", "Contacto"];
export const islands = ["Santa Cruz", "Isabela", "San Cristóbal", "Otro"];
export const locations = [
  "Tengo un local abierto al público.",
  "Trabajo principalmente con citas o reservas.",
  "Trabajo desde casa o de manera independiente.",
  "Vendo o presto mis servicios de forma digital.",
  "Otro",
];
export const offline = "Todavía no tengo presencia digital";
export const platforms = ["Instagram", "Facebook", "TikTok", "WhatsApp Business", offline];
export const areas = [
  "Identidad e imagen de marca (branding)",
  "Manejo y planificación de redes sociales",
  "Estrategia y dirección de comunicación",
  "Creación de contenido para redes sociales",
  "Fotografía y producción de videos",
  "Publicidad y diseños promocionales",
  "Otro",
];
const services = ["aibrand", "aimark", "aimark", "aiprod", "aiprod", "aibrand", "no-se"];

export const labels = {
  businessName: "¿Cómo se llama tu negocio?",
  industry: "¿A qué se dedica y qué productos o servicios ofrece?",
  value: "¿Qué valor les ofrece tu negocio a tus clientes?",
  difference: "¿Qué te diferencia de otros negocios que ofrecen algo similar?",
  island: "¿En qué lugar de Galápagos está ubicado tu negocio?",
  location: "¿Dónde o cómo funciona tu negocio?",
  networks: "¿En qué redes sociales o plataformas está presente?",
  website: "¿Cuáles son los enlaces o nombres de usuario de tus redes?",
  challenge: "¿Cuáles son los principales desafíos de tu marca?",
  goal: "¿Qué te gustaría mejorar de tu estrategia actual?",
  productFocus: "¿Cuál es tu producto o servicio estrella?",
  competitors: "¿Quiénes son tus principales competidores?",
  area: "¿En qué área te gustaría recibir ayuda de AIVAN Studios?",
  name: "¿Cómo te llamas?",
  phone: "¿A qué número de WhatsApp podemos escribirte?",
};

export const limits = {
  businessName: 120, industry: 120, value: 180, difference: 180,
  islandOther: 100, locationOther: 120, website: 220,
  challenge: 280, goal: 360, productFocus: 220, competitors: 150,
  areaOther: 120, name: 120, phone: 32,
};
export type TextKey = keyof typeof limits;
export const empty = {
  businessName: "", industry: "", value: "", difference: "", island: "", islandOther: "",
  location: "", locationOther: "", networks: [] as string[], website: "",
  challenge: "", goal: "", productFocus: "", competitors: "", area: "", areaOther: "",
  name: "", phone: "", companyWebsite: "", privacyAccepted: false,
};
export type Answers = typeof empty;

const clean = (text: string) => text.trim().replace(/\s+/g, " ");
export function checkStep(f: Answers, step: number) {
  if (step === 0) {
    if (clean(f.businessName).length < 2) return "Escribe el nombre de tu negocio.";
    if (clean(f.industry).length < 2) return "Cuéntanos a qué se dedica tu negocio.";
    if (!clean(f.value)) return "Cuéntanos qué valor ofreces a tus clientes.";
    if (!clean(f.difference)) return "Indica qué te diferencia de tus competidores.";
  }
  if (step === 1) {
    if (!islands.includes(f.island) || (f.island === "Otro" && !clean(f.islandOther))) return "Indica dónde está tu negocio.";
    if (!locations.includes(f.location) || (f.location === "Otro" && !clean(f.locationOther))) return "Indica cómo funciona tu negocio.";
    if (!f.networks.length || f.networks.some(n => !platforms.includes(n)) || new Set(f.networks).size !== f.networks.length ||
      (f.networks.includes(offline) && f.networks.length > 1)) return "Revisa las plataformas seleccionadas.";
    if (!f.networks.includes(offline) && !clean(f.website)) return "Escribe tu usuario o enlace de redes sociales.";
  }
  if (step === 2) {
    if (clean(f.challenge).length < 6) return "Describe tus desafíos con al menos 6 caracteres.";
    if (clean(f.goal).length < 6) return "Describe lo que quieres mejorar con al menos 6 caracteres.";
    if (!clean(f.productFocus)) return "Indica tu producto o servicio estrella.";
    if (!clean(f.competitors)) return "Indica tus competidores o escribe que aún no los conoces.";
    if (!areas.includes(f.area) || (f.area === "Otro" && !clean(f.areaOther))) return "Indica en qué área necesitas ayuda.";
  }
  if (step === 3) {
    if (clean(f.name).length < 2) return "Indica tu nombre para que sepamos con quién hablar.";
    const number = f.phone.replace(/[\s().-]/g, "");
    if (!/^(?:0?9\d{8}|5939\d{8}|\+[1-9]\d{7,14})$/.test(number)) return "Revisa tu WhatsApp. Usa 09 seguido de 8 dígitos o incluye el código internacional con +.";
    if (!f.privacyAccepted) return "Confirma que leíste el aviso de privacidad.";
  }
  return "";
}

export function parseAnswers(input: Record<string, unknown>): Answers | null {
  const f = { ...empty };
  for (const key of Object.keys(limits) as TextKey[]) {
    const val = input[key];
    if (typeof val !== "string" || val.length > limits[key]) return null;
    f[key] = clean(val);
  }
  for (const key of ["island", "location", "area"] as const) {
    const val = input[key];
    if (typeof val !== "string") return null;
    f[key] = val;
  }
  if (!Array.isArray(input.networks) || !input.networks.every(n => typeof n === "string")) return null;
  f.networks = input.networks;
  f.privacyAccepted = input.privacyAccepted === true;
  return steps.some((_, i) => checkStep(f, i)) ? null : f;
}

// Keep the existing submit-brief contract and readable records. Each line
// contains one answer. Values are single-line and the two groups fit the
// deployed function's 900-character limit even at maximum field lengths.
const context = ["challenge", "value", "difference", "competitors"] as const;
const targets = ["goal", "location", "networks", "area"] as const;
const prefixes = {
  challenge: "Desafíos", value: "Propuesta de valor", difference: "Diferencia", competitors: "Competidores",
  goal: "Mejora", location: "Modalidad", networks: "Canales", area: "Ayuda solicitada",
};
type Detail = keyof typeof prefixes;
export function toLead(f: Answers) {
  const choose = (key: "area" | "island" | "location") => f[key] === "Otro" ? f[(key + "Other") as TextKey] : f[key];
  const lines: Record<Detail, string> = { ...f, location: choose("location"), networks: f.networks.join(", "), area: choose("area") };
  const format = (group: readonly Detail[]) => group.map(k => prefixes[k] + ": " + clean(lines[k])).join("\n");
  return {
    businessName: f.businessName, industry: f.industry, city: choose("island"),
    challenge: format(context), goal: format(targets), productFocus: f.productFocus,
    service: services[areas.indexOf(f.area)], name: f.name, phone: f.phone,
    website: f.networks.includes(offline) ? "" : f.website,
    networks: f.networks.filter(n => n !== offline).map(n => n === "WhatsApp Business" ? "otra" : n.toLowerCase()),
    privacyAccepted: f.privacyAccepted,
  };
}

export function readDetails(challenge: string | null, goal: string | null) {
  const lines = [challenge, goal].join("\n").split("\n");
  const keys = [...context, ...targets];
  if (lines.length !== keys.length) return null;
  const result = {} as Record<Detail, string>;
  for (const [i, key] of keys.entries()) {
    const start = prefixes[key] + ": ";
    if (!lines[i].startsWith(start)) return null;
    result[key] = lines[i].slice(start.length);
  }
  return result;
}
