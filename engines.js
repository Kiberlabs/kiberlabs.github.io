/**
 * KiberLabs Interactive Browser Engines (Pure ES2023, zero external dependencies).
 * Faithfully mirrors the deterministic Python logic of Repos #1, #2, #4, #5, #6, #8, and #9
 * so prospective B2B clients can test real rules live inside kiberlabs.github.io.
 */

export const SAMPLE_CORPUS = [
  {
    chunk_id: "REG-GDPR-2026::c001",
    doc_id: "REG-GDPR-2026",
    title: "B2B Data Protection & Breach Notification Regulation",
    section_ref: "Article 1: Scope and Definitions",
    text: "This regulation governs automated processing of personal customer records by B2B software processors operating within the European Economic Area.",
    chunk_hash: "db9e4e94ddc6f851",
  },
  {
    chunk_id: "REG-GDPR-2026::c002",
    doc_id: "REG-GDPR-2026",
    title: "B2B Data Protection & Breach Notification Regulation",
    section_ref: "Article 4: Incident Notification Deadline",
    text: "Upon discovering a confirmed personal data breach, the data processor must notify the controller without undue delay and no later than 72 hours after detection, including affected record counts and mitigation steps.",
    chunk_hash: "3d35debad5472617",
  },
  {
    chunk_id: "REG-GDPR-2026::c003",
    doc_id: "REG-GDPR-2026",
    title: "B2B Data Protection & Breach Notification Regulation",
    section_ref: "Article 7: Audit Log Retention",
    text: "Access logs and cryptographic audit hashes must be retained in append-only storage for a minimum of 24 months and purged automatically after 60 months unless subject to active litigation.",
    chunk_hash: "b3b109059d516041",
  },
  {
    chunk_id: "POL-ESCROW-SLA::c002",
    doc_id: "POL-ESCROW-SLA",
    title: "Commercial Fixed-Price Milestone & Escrow Settlement Policy",
    section_ref: "Section 2: Acceptance & QA Verification",
    text: "Every milestone delivery must include automated unit tests and reproducible CLI commands. Clients have 5 business days to verify deliverables against the agreed acceptance criteria before automatic escrow release.",
    chunk_hash: "91c4e8a712b3f04d",
  },
  {
    chunk_id: "NORM-ES-FACTURA::c001",
    doc_id: "NORM-ES-FACTURA",
    title: "Normativa Interna de Retención de Facturas y Contratación B2B",
    section_ref: "Artículo 3: Conservación de Facturas Electrónicas",
    text: "Todas las facturas electrónicas emitidas a clientes corporativos deben conservarse en formato estructurado PDF y XML durante un plazo mínimo de 6 años para inspecciones fiscales.",
    chunk_hash: "f2a908c561e34b72",
  },
];

const STOPWORDS = new Set([
  // EN
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "what", "when", "how",
  "does", "under", "about", "into", "your", "have", "must", "can", "will",
  "to", "in", "of", "on", "at", "by", "an", "is", "as", "be", "or", "if", "it", "no", "so", "we", "do",
  // ES
  "los", "las", "del", "una", "uno", "para", "con", "que", "como", "cual", "cuando", "sobre", "por",
  "son", "esta", "este", "puede", "debe", "entre",
  "de", "en", "el", "la", "es", "un", "al", "lo", "se", "su", "si", "ni", "ya",
]);

const ZERO_WIDTH_RE = /[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u00ad]/g;

/** Fold Unicode diacritics and smart punctuation into lowercase ASCII for bilingual EN/ES matching. */
export function foldAscii(str) {
  return String(str || "")
    .replace(ZERO_WIDTH_RE, "")
    .normalize("NFKC")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u02BC]/g, "'")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .toLowerCase();
}

const MAX_SAFE_AMOUNT = 1e12;

function toNumberOrNaN(val, defaultVal = undefined) {
  if (val === undefined || val === null || val === "") {
    return defaultVal !== undefined ? defaultVal : NaN;
  }
  if (typeof val === "boolean") return NaN;
  return Number(val);
}

function toBool(val) {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const norm = val.trim().toLowerCase();
    if (norm === "false" || norm === "0" || norm === "no" || norm === "off" || norm === "") return false;
    if (norm === "true" || norm === "1" || norm === "yes" || norm === "on") return true;
  }
  return Boolean(val);
}

/** Deterministic 3-stage B2B net-margin sieve mirroring Repo #1 (sieve_monitor). */
export function evaluateMarginSieve(input) {
  const src = input && typeof input === "object" ? input : {};
  const supplier = toNumberOrNaN(src.supplierPrice);
  const resale = toNumberOrNaN(src.resalePrice);
  const shipping = toNumberOrNaN(src.shippingCost, 0);
  const feePctRaw = toNumberOrNaN(src.marketplaceFeePct, 0);
  const reservePctRaw = toNumberOrNaN(src.returnReservePct, 0);
  const deliveryDays = toNumberOrNaN(src.deliveryDays, 0);
  const rating = toNumberOrNaN(src.rating, 0);
  const inStock = toBool(src.inStock);
  const euDispatch = toBool(src.euDispatch);

  if (![supplier, resale, shipping, feePctRaw, reservePctRaw, deliveryDays, rating].every(Number.isFinite)) {
    return { approved: false, stage: "schema_guard", reasons: ["non_finite_numeric_input"], netProfit: 0, netMarginPct: 0, score: 0 };
  }

  const schemaReasons = [];
  if (resale <= 0 || supplier <= 0) schemaReasons.push("prices_must_be_positive");
  if (shipping < 0) schemaReasons.push("shipping_cost<0");
  if (supplier > MAX_SAFE_AMOUNT || resale > MAX_SAFE_AMOUNT || shipping > MAX_SAFE_AMOUNT) {
    schemaReasons.push("amount_overflow");
  }
  if (feePctRaw < 0 || feePctRaw >= 100 || reservePctRaw < 0 || reservePctRaw >= 100) {
    schemaReasons.push("fee_pct_out_of_range");
  }
  if (feePctRaw + reservePctRaw >= 100) {
    schemaReasons.push("combined_fee_and_reserve>=100%");
  }
  if (deliveryDays < 0 || deliveryDays > 365) schemaReasons.push("delivery_days_out_of_range");
  if (rating < 0 || rating > 5) schemaReasons.push("rating_out_of_range");

  if (schemaReasons.length > 0) {
    return { approved: false, stage: "schema_guard", reasons: schemaReasons, netProfit: 0, netMarginPct: 0, score: 0 };
  }

  const feePct = feePctRaw / 100;
  const reservePct = reservePctRaw / 100;

  const fees = resale * (feePct + reservePct);
  const netProfit = Number((resale - (supplier + shipping + fees)).toFixed(2));
  const netMargin = Number((netProfit / resale).toFixed(4));
  const netMarginPct = Number((netMargin * 100).toFixed(1));
  if (!Number.isFinite(netProfit) || !Number.isFinite(netMargin) || !Number.isFinite(netMarginPct)) {
    return { approved: false, stage: "schema_guard", reasons: ["amount_overflow"], netProfit: 0, netMarginPct: 0, score: 0 };
  }

  const hardReasons = [];
  if (!inStock) hardReasons.push("out_of_stock");
  if (!euDispatch) hardReasons.push("non_eu_dispatch");
  if (deliveryDays > 5) hardReasons.push("delivery_days>5");
  if (rating < 4.2) hardReasons.push("rating<4.2");

  if (hardReasons.length > 0) {
    return { approved: false, stage: "stage_1_hard_gate", reasons: hardReasons, netProfit, netMarginPct, score: 0 };
  }

  const econReasons = [];
  if (netProfit < 8.0) econReasons.push("net_profit<8.00 EUR");
  if (netMargin < 0.18) econReasons.push("net_margin<18%");

  if (econReasons.length > 0) {
    return {
      approved: false,
      stage: "stage_2_margin_sieve",
      reasons: econReasons,
      netProfit,
      netMarginPct,
      score: Number(Math.max(0, netMargin * 100).toFixed(1)),
    };
  }

  const marginScore = Math.min(55, netMargin * 140);
  const ratingScore = (rating / 5) * 25;
  const speedScore = Math.max(0, (5 - deliveryDays + 1) * 4);
  const score = Number(Math.min(100, marginScore + ratingScore + speedScore).toFixed(1));

  return {
    approved: true,
    stage: "stage_3_approved",
    reasons: ["passed_all_gates"],
    netProfit,
    netMarginPct,
    score,
  };
}

/** Zero-hallucination RAG citation verifier mirroring Repo #4 (b2b-rag-citation-engine). */
export function runGroundedRagQuery(query, minOverlap = 0.25) {
  const rawTokens = foldAscii(query).match(/[a-z0-9]+/g) || [];
  const tokens = [...new Set(rawTokens.filter((t) => t.length >= 2 && !STOPWORDS.has(t)))];

  if (tokens.length === 0) {
    return {
      status: "INSUFFICIENT_EVIDENCE",
      verified: true,
      tokens: [],
      citations: [],
    };
  }

  const scored = [];
  for (const ch of SAMPLE_CORPUS) {
    const docTokens = new Set(foldAscii(`${ch.title} ${ch.section_ref} ${ch.text}`).match(/[a-z0-9]+/g) || []);
    let hits = 0;
    for (const tok of tokens) {
      if (docTokens.has(tok)) hits += 1;
    }
    const overlap = Number((hits / tokens.length).toFixed(4));
    if (hits > 0 && overlap >= minOverlap) {
      scored.push({ ...ch, overlap });
    }
  }

  scored.sort((a, b) => b.overlap - a.overlap);
  if (scored.length === 0) {
    return {
      status: "INSUFFICIENT_EVIDENCE",
      verified: true,
      tokens,
      citations: [],
    };
  }

  return {
    status: "GROUNDED",
    verified: true,
    tokens,
    citations: scored.slice(0, 3),
  };
}

const SPAM_PATTERNS = ["crypto airdrop", "casino bonus", "forex signal", "buy followers", "gana dinero rapido"];
const HUMAN_PATTERNS = ["agente humano", "hablar con una persona", "human agent", "real person", "talk to a human"];
const COMPLAINT_OPTOUT_PATTERNS = [
  "stop messaging", "stop contacting", "do not contact", "dont contact", "don't contact",
  "unsubscribe", "opt out", "opt-out", "remove my", "delete my data", "erase my data",
  "remove my data", "no me escribas", "no me escribais", "no me contactes", "no me contacteis",
  "deja de escribir", "dejad de escribir", "deja de contactar", "deja de contactarme",
  "dejad de contactar", "dejad de contactarme",
  "darme de baja", "darse de baja", "dar de baja", "dadme de baja", "daros de baja", "quita mi anuncio",
  "borra mis datos", "borrad mis datos", "borra mi", "borrad mi", "borrar mis datos",
  "elimina mis datos", "eliminad mis datos", "elimina mi", "eliminad mi", "eliminar mis datos",
  "suprime mis datos", "suprimid mis datos", "suprime mi", "suprimid mi",
  "derecho al olvido", "denunciar",
];
const GDPR_OPTOUT_ACTION = "(?:(?:delete|erase|remove|borr\\w*|elimin\\w*|suprim\\w*)\\s+(?:all\\s+|todos\\s+)?(?:my|our|mi|mis|nuestr[oa]s?)\\b|baja|opt[- ]?out|erasure|complaint|reclamacion|denuncia\\w*|report\\s+(?:you|this|it|to)\\b|aepd|ico)";
const GDPR_OPTOUT_RE = new RegExp(
  `\\b(?:(?:gdpr|rgpd)\\b.{0,40}\\b${GDPR_OPTOUT_ACTION}|${GDPR_OPTOUT_ACTION}.{0,40}\\b(?:gdpr|rgpd)\\b|(?:gdpr|rgpd)\\s+(?:removal|deletion)\\b)`
);
// b2b_automation precedes messaging_bot so composite stacks like "FastAPI bot" route to b2b_automation.
const SERVICE_KEYWORDS = {
  web_scraping: [
    "scraping", "scraper", "monitor de precios", "monitorear precios", "seguimiento de precios",
    "extraer precios", "catalogo", "price monitor", "extraer datos",
  ],
  b2b_automation: [
    "automatizacion", "automatizar", "automation", "api", "fastapi", "docker", "rag", "dashboard",
    "panel de control", "panel admin", "panel administrativo", "panel web", "panel b2b", "admin panel",
  ],
  messaging_bot: ["bot", "whatsapp", "telegram", "chatbot"],
  video_pipeline: ["video", "ffmpeg", "subtitle", "subtitles", "subtitulo", "subtitulos", "reels", "shorts"],
};
const ES_HINTS = ["hola", "buenas", "necesito", "quiero", "presupuesto", "precio", "empresa", "para"];
const EN_HINTS = ["hello", "hi", "need", "looking", "budget", "price", "company", "build", "quote"];
const AMT = "(\\d{1,3}(?:[.,]\\d{3})+|\\d{1,6})([.,]\\d{1,2})?(?!\\d|[.,]\\d)";
const BUDGET_RE = new RegExp(
  `(?:[€$]\\s*${AMT}([km])?(?![a-z])|(?<![\\d.,])${AMT}([km])?\\s*(?:€|eur|euros?|usd|\\$)(?![a-z]))`,
  "ig"
);

function compileWordMatcher(phrases) {
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"));
  return new RegExp(`\\b(?:${escaped.join("|")})\\b`);
}

const SPAM_RE = compileWordMatcher(SPAM_PATTERNS);
const HUMAN_RE = compileWordMatcher(HUMAN_PATTERNS);
const OPTOUT_RE = compileWordMatcher(COMPLAINT_OPTOUT_PATTERNS);
const SERVICE_MATCHERS = Object.entries(SERVICE_KEYWORDS).map(([svc, kws]) => [svc, compileWordMatcher(kws)]);

/** Deterministic bilingual lead bot state machine mirroring Repo #2 (omnichannel-lead-bot). */
export function stepLeadBotSession(session, messageText) {
  const msg = String(messageText ?? "");
  const baseSession = session && typeof session === "object" && !Array.isArray(session) ? session : {};
  const next = { lang: "en", state: "new", service_need: null, estimated_budget_eur: null, ...baseSession };
  const norm = foldAscii(msg);
  const words = new Set(norm.match(/[a-z]+/g) || []);

  const esScore = ES_HINTS.filter((w) => words.has(w)).length + (msg.includes("¿") || msg.includes("ñ") || msg.includes("Ñ") ? 2 : 0);
  const enScore = EN_HINTS.filter((w) => words.has(w)).length;
  if (enScore > esScore) next.lang = "en";
  else if (esScore > enScore) next.lang = "es";

  const isSpam = (norm.match(/https?:\/\//g) || []).length >= 3 || SPAM_RE.test(norm);
  const isComplaintOptout = OPTOUT_RE.test(norm) || GDPR_OPTOUT_RE.test(norm);
  const wantsHuman = HUMAN_RE.test(norm);

  let detectedService = null;
  for (const [svc, re] of SERVICE_MATCHERS) {
    if (re.test(norm)) {
      detectedService = svc;
      break;
    }
  }

  let budgetEur = null;
  for (const bMatch of msg.matchAll(BUDGET_RE)) {
    const intPart = (bMatch[1] || bMatch[4] || "").replace(/[.,]/g, "");
    const decPart = (bMatch[2] || bMatch[5] || "").replace(",", ".");
    const suffix = (bMatch[3] || bMatch[6] || "").toLowerCase();
    const mult = suffix === "k" ? 1000 : suffix === "m" ? 1_000_000 : 1;
    const num = Number(`${intPart}${decPart}`) * mult;
    if (Number.isFinite(num) && num >= 50 && num <= 250000) {
      budgetEur = num;
      break;
    }
  }

  if (detectedService) next.service_need = detectedService;
  if (budgetEur !== null) next.estimated_budget_eur = budgetEur;

  let reply = null;
  let intent = "unknown";

  if (next.state === "spam_blocked") {
    intent = "spam";
    reply = null;
  } else if (next.state === "silenced" || isComplaintOptout) {
    next.state = "silenced";
    intent = "complaint_optout";
    reply = null;
  } else if (isSpam) {
    next.state = "spam_blocked";
    intent = "spam";
    reply = null;
  } else if (next.state === "handoff_ready") {
    intent = "already_queued";
    reply = next.lang === "es"
      ? "Tu solicitud ya está en manos de un ingeniero de KiberLabs; te responderemos enseguida."
      : "Your request is already queued with a KiberLabs engineer; we will reply shortly.";
  } else if (wantsHuman) {
    next.state = "handoff_ready";
    intent = "human_escalation";
    reply = next.lang === "es"
      ? "Entendido. Paso tu conversación directamente a un ingeniero de KiberLabs."
      : "Understood — routing your conversation straight to a KiberLabs specialist now.";
  } else if (next.service_need && next.estimated_budget_eur !== null) {
    next.state = "handoff_ready";
    intent = "qualified_lead";
    reply = next.lang === "es"
      ? `¡Recibido! Alcance de ${next.service_need} (~${next.estimated_budget_eur} EUR) en cola. Un ingeniero revisará tu caso en breve.`
      : `All set! Your ${next.service_need} scope (~€${next.estimated_budget_eur}) is queued for a senior engineer.`;
  } else if (!next.service_need) {
    next.state = "awaiting_service";
    intent = "greeting_or_unclear";
    reply = next.lang === "es"
      ? "¡Hola! Soy el asistente técnico de KiberLabs. ¿Qué necesitas automatizar? (Scraping, Bot WhatsApp/Telegram, RAG o API FastAPI)"
      : "Hi! KiberLabs automated intake here. What would you like to automate? (Scraping, WhatsApp/Telegram Bot, RAG, or FastAPI)";
  } else {
    next.state = "awaiting_budget";
    intent = "service_inquiry";
    reply = next.lang === "es"
      ? `Perfecto (${next.service_need}). ¿Qué presupuesto aproximado manejáis (ej. 500€–1.500€)?`
      : `Got it (${next.service_need}). What approximate budget range do you have in mind (e.g., €500–€1,500)?`;
  }

  return { session: next, intent, reply };
}

const _IBAN_LEN = {
  AD: 24, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29,
  BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20,
  EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18,
  GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27,
  JO: 30, KW: 30, KZ: 20, LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21,
  MC: 27, MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15,
  PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24, SE: 24,
  SI: 19, SK: 24, SM: 27, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20,
};

/** Validate an IBAN string using ISO 13616 country lengths and the MOD-97-10 checksum algorithm. */
export function validateIbanMod97(iban) {
  const clean = String(iban || "").replace(/[\s-]+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
  const expectedLen = _IBAN_LEN[clean.slice(0, 2)];
  if (expectedLen !== undefined && clean.length !== expectedLen) return false;
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  let rem = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    const expanded = code >= 65 && code <= 90 ? String(code - 55) : ch;
    for (const digit of expanded) {
      rem = (rem * 10 + Number(digit)) % 97;
    }
  }
  return rem === 1;
}

/** Deterministic 3-way PO/GRN/Invoice reconciliation mirroring Repo #6 (b2b-invoice-reconciliation-engine). */
export function evaluateInvoice3Way(input) {
  const src = input && typeof input === "object" ? input : {};
  const poTotal = toNumberOrNaN(src.poTotal);
  const grnTotal = toNumberOrNaN(src.grnTotal);
  const invoiceTotal = toNumberOrNaN(src.invoiceTotal);
  const iban = String(src.iban || "").trim();
  const approvedVendor = toBool(src.approvedVendor);
  const duplicateInvoice = toBool(src.duplicateInvoice);

  const ibanValid = validateIbanMod97(iban);
  if (![poTotal, grnTotal, invoiceTotal].every(Number.isFinite)) {
    return {
      verdict: "BLOCKED",
      risk_score: 100,
      iban_valid: ibanValid,
      po_variance_pct: 100,
      grn_variance_pct: 100,
      triggers: ["invalid_non_finite_amounts"],
    };
  }
  if (poTotal <= 0 || grnTotal <= 0 || invoiceTotal <= 0) {
    return {
      verdict: "BLOCKED",
      risk_score: 100,
      iban_valid: ibanValid,
      po_variance_pct: 100,
      grn_variance_pct: 100,
      triggers: ["invalid_non_positive_amounts"],
    };
  }
  if (poTotal > MAX_SAFE_AMOUNT || grnTotal > MAX_SAFE_AMOUNT || invoiceTotal > MAX_SAFE_AMOUNT) {
    return {
      verdict: "BLOCKED",
      risk_score: 100,
      iban_valid: ibanValid,
      po_variance_pct: 100,
      grn_variance_pct: 100,
      triggers: ["amount_exceeds_safe_limit"],
    };
  }

  const poVariancePct = Number((((invoiceTotal - poTotal) / poTotal) * 100).toFixed(2));
  const grnVariancePct = Number((((invoiceTotal - grnTotal) / grnTotal) * 100).toFixed(2));
  const grnPoVariancePct = Number((((grnTotal - poTotal) / poTotal) * 100).toFixed(2));
  if (![poVariancePct, grnVariancePct, grnPoVariancePct].every(Number.isFinite)) {
    return {
      verdict: "BLOCKED",
      risk_score: 100,
      iban_valid: ibanValid,
      po_variance_pct: 100,
      grn_variance_pct: 100,
      triggers: ["amount_exceeds_safe_limit"],
    };
  }
  const triggers = [];
  let risk = 0;
  let critical = false;

  if (duplicateInvoice) {
    risk += 60;
    critical = true;
    triggers.push("duplicate_invoice_detected");
  }
  if (!ibanValid) {
    risk += 50;
    critical = true;
    triggers.push("invalid_iban_mod97");
  }
  if (!approvedVendor) {
    risk += 45;
    critical = true;
    triggers.push("unapproved_vendor");
  }
  const poDiffRatio = Math.abs(invoiceTotal - poTotal) / poTotal;
  if (poDiffRatio > 0.10 + 1e-12) {
    risk += 40;
    triggers.push(`po_variance_critical(${poVariancePct}%)`);
  } else if (poDiffRatio > 0.03 + 1e-12) {
    risk += 25;
    triggers.push(`po_price_variance>3%(${poVariancePct}%)`);
  }
  const grnDiffRatio = (invoiceTotal - grnTotal) / grnTotal;
  if (grnDiffRatio > 0.005 + 1e-12) {
    risk += 30;
    triggers.push(`billed_exceeds_grn(${grnVariancePct}%)`);
  } else if (grnDiffRatio < -0.005 - 1e-12) {
    risk += 20;
    triggers.push(`billed_below_grn(${grnVariancePct}%)`);
  }
  const grnPoDiffRatio = Math.abs(grnTotal - poTotal) / poTotal;
  if (grnPoDiffRatio > 0.03 + 1e-12) {
    risk += 15;
    triggers.push(`grn_po_variance(${grnPoVariancePct}%)`);
  }

  const BLOCK_SCORE = 70;
  const riskScore = Math.min(100, risk);
  const verdict = critical || riskScore >= BLOCK_SCORE ? "BLOCKED" : triggers.length > 0 ? "REVIEW" : "PASS";
  return {
    verdict,
    risk_score: riskScore,
    iban_valid: ibanValid,
    po_variance_pct: poVariancePct,
    grn_variance_pct: grnVariancePct,
    triggers: triggers.length > 0 ? triggers : ["3way_match_verified"],
  };
}

export const MAINTENANCE_MANUALS = [
  {
    manual_id: "MAN-CNC402",
    section: "sec-4.2",
    equipment_model: "CNC-402",
    content: "Fault E-404 (Spindle Overheat): Stop spindle feed immediately, verify coolant flow >= 12 L/min, inspect spindle fan relay K4, and cool motor housing below 45 C before resetting alarm E-404.",
  },
  {
    manual_id: "MAN-CNC402",
    section: "sec-5.1",
    equipment_model: "CNC-402",
    content: "Fault E-501 (Axis Servo Overload): Check X/Y ballscrew lubrication pressure and clear chip accumulation around linear encoder strips.",
  },
  {
    manual_id: "MAN-PUMP104",
    section: "sec-2.3",
    equipment_model: "PUMP-104",
    content: "Fault ERR-209 (Cavitation & Pressure Drop / Cavitación): Inspect suction strainer for debris, bleed air from housing vent valve, and confirm inlet pressure exceeds 1.4 bar.",
  },
  {
    manual_id: "MAN-HVAC210",
    section: "sec-3.1",
    equipment_model: "HVAC-210",
    content: "Fault ALM-312 (Chiller Refrigerant Pressure): Check condenser fan breaker F2, inspect evaporator delta-T, and verify refrigerant pressure within 14-18 bar.",
  },
];

const MAINT_EQ_PREFIXES = new Set([
  "CNC", "PUMP", "COMP", "HVAC", "PLC", "VFD", "MTR", "GEN", "BLR",
  "CONV", "ROB", "CHIL", "CHILLER", "TURB", "VALV", "VALVE", "HX", "PRESS", "MILL", "LATHE",
]);
const MAINT_NON_EQ_PREFIXES = new Set([
  "ERR", "ALM", "FLT", "EC", "FC", "CODE",
  "ISO", "SEC", "IEC", "DIN", "ANSI", "OSHA", "NFPA", "ASTM", "MAN", "UTF",
  "EN", "ASME", "IEEE", "GDPR",
]);
const MAINT_LEADING_TAG_RE = /^(?:\[[^\]]+\]\s*)+/;
const MAINT_LABELED_FAULT_RE = /\b(?:(?:fault(?:\s+code)?|error(?:\s+code)?|alarm(?:\s+code)?|c[oó]digo(?:\s+de\s+(?:error|fallo|alarma))?|fallo|alarma)(?:\s*[:=#]\s*|\s+)((?:(?:ERR|ALM|FLT|EC|FC|CODE|[EF])(?:[-_]|[ \t]+)|[A-Z]{1,4}[-_]?)?\d{1,5}[A-Z]?)|(?:err|code|alm|flt)(?:\s*[:=#]\s*((?:(?:ERR|ALM|FLT|EC|FC|CODE|[EF])(?:[-_]|[ \t]+)|[A-Z]{1,4}[-_]?)?\d{1,5}[A-Z]?)|\s+((?:(?:ERR|ALM|FLT|EC|FC|CODE|[EF])(?:[-_]|[ \t]+)|[A-Z]{1,4}[-_]?)\d{1,5}[A-Z]?)))\b/i;
const MAINT_STANDALONE_FAULT_RE = /\b((?:ERR|ALM|FLT|EC|FC|CODE)(?:[-_]|[ \t]+)?\d{1,5}[A-Z]?|[EF](?:[-_]|[ \t]+)\d{1,5}[A-Z]?|[EF]\d{2,4})\b/i;
const MAINT_KNOWN_EQ_RE = /\b((CNC|PUMP|COMP|HVAC|PLC|VFD|MTR|GEN|BLR|CONV|ROB|CHILLER|CHIL|TURB|VALVE|VALV|HX|PRESS|MILL|LATHE)(?:[-_]|[ \t]+)?(\d{1,5}[A-Z0-9]*))\b/ig;
const MAINT_FALLBACK_EQ_RE = /\b([A-Z]{2,8}[-_]\d{1,5}[A-Z0-9]*)\b/g;
const MAINT_UNICODE_EQ_RE = /(?<![\p{L}\p{N}_])([\p{L}]{2,10}[-_]\d{1,5}[\p{L}\p{N}]*)(?![\p{L}\p{N}_])/gu;
const MAX_INT64_BIGINT = 9223372036854775807n;

function parseUpdateId(rawUid) {
  if (typeof rawUid === "bigint") {
    return rawUid >= 0n && rawUid <= MAX_INT64_BIGINT ? rawUid : null;
  }
  if (typeof rawUid === "number") {
    if (!Number.isInteger(rawUid) || rawUid < 0 || rawUid > 9223372036854775807) return null;
    return BigInt(rawUid) <= MAX_INT64_BIGINT ? rawUid : null;
  }
  if (typeof rawUid === "string") {
    const trimmed = rawUid.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const bi = BigInt(trimmed);
    if (bi > MAX_INT64_BIGINT) return null;
    return bi <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(bi) : bi;
  }
  return null;
}

function normCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/[\s_]+/g, "-");
}

function prefixAlpha(code) {
  const m = String(code || "").match(/^([\p{L}]+)/u);
  return m ? m[1] : "";
}

/** Deterministic bilingual EN/ES industrial maintenance field extraction mirroring Repo #8. */
export function extractMaintenanceFields(text) {
  const clean = String(text ?? "")
    .replaceAll("\u0000", "")
    .replace(ZERO_WIDTH_RE, "")
    .normalize("NFKC");
  if (!clean.trim()) {
    return { equipment_id: "UNKNOWN", fault_code: "NONE", symptom: "unspecified", severity: "MEDIUM" };
  }

  let faultCode = "NONE";
  const labeledMatch = clean.match(MAINT_LABELED_FAULT_RE);
  if (labeledMatch) {
    const rawFault = labeledMatch[1] || labeledMatch[2] || labeledMatch[3];
    if (rawFault) {
      const cand = normCode(rawFault);
      if (!MAINT_EQ_PREFIXES.has(prefixAlpha(cand))) faultCode = cand;
    }
  }
  if (faultCode === "NONE") {
    const standMatch = clean.match(MAINT_STANDALONE_FAULT_RE);
    if (standMatch) faultCode = normCode(standMatch[1]);
  }

  const bodyNoTags = clean.replace(MAINT_LEADING_TAG_RE, "");
  let equipmentId = "UNKNOWN";
  for (const m of bodyNoTags.matchAll(MAINT_KNOWN_EQ_RE)) {
    const cand = `${m[2].toUpperCase()}-${m[3].toUpperCase()}`;
    if (cand !== faultCode && !MAINT_NON_EQ_PREFIXES.has(prefixAlpha(cand))) {
      equipmentId = cand;
      break;
    }
  }
  if (equipmentId === "UNKNOWN") {
    for (const m of bodyNoTags.matchAll(MAINT_FALLBACK_EQ_RE)) {
      const cand = normCode(m[1]);
      if (cand !== faultCode && !MAINT_NON_EQ_PREFIXES.has(prefixAlpha(cand))) {
        equipmentId = cand;
        break;
      }
    }
  }

  const folded = foldAscii(clean);
  let severity = "MEDIUM";
  if (/\b(critical|emergency|shutdown|stopped|tripped|trip|fire|smoke|hazard|critico|critica|emergencia|parada|incendio|humo)\b/.test(folded)) {
    severity = "CRITICAL";
  } else if (/\b(urgent|overheating|overheat|leaking|leak|pressure\s+drop|high|severe|failed|failure|breakdown|urgente|sobrecalentamiento|fuga|grave|averia|alta)\b/.test(folded)) {
    severity = "HIGH";
  } else if (/\b(minor|low|routine|cosmetic|scheduled|inspection|preventive|menor|rutina|preventivo|preventiva|inspeccion|baja)\b/.test(folded)) {
    severity = "LOW";
  }

  const symptom = bodyNoTags.trim().replace(/\s+/g, " ").slice(0, 240) || "unspecified";
  return { equipment_id: equipmentId, fault_code: faultCode, symptom, severity };
}

function containsMaintIdentifier(foldedText, ident) {
  const segs = foldAscii(ident).match(/[\p{L}]+|[0-9]+/gu);
  if (!segs || segs.length === 0) return false;
  const pat = `(?<![\\p{L}\\p{N}])${segs.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[-_\\s]*")}(?![\\p{L}\\p{N}])`;
  return new RegExp(pat, "u").test(foldedText);
}

/** Grounded Telegram Maintenance & Manual FTS5 RAG evaluator mirroring Repo #8. */
export function evaluateMaintenanceRag(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const rawUid = src.updateId ?? 1001;
  const updateId = parseUpdateId(rawUid);
  const jsonUid = typeof updateId === "bigint" ? String(updateId) : updateId;
  const text = String(src.text ?? "").replaceAll("\u0000", "").replace(ZERO_WIDTH_RE, "").normalize("NFKC");
  const seen = src.seenUpdateIds instanceof Set
    ? src.seenUpdateIds
    : new Set(Array.isArray(src.seenUpdateIds) ? src.seenUpdateIds : []);

  if (updateId === null) {
    return {
      status: "rejected",
      update_id: null,
      deduplicated: false,
      refused: true,
      extraction: extractMaintenanceFields(""),
      citations: [],
      answer: "INVALID_PAYLOAD: update_id must be a non-negative integer.",
    };
  }

  if (!text.trim()) {
    return {
      status: "rejected",
      update_id: jsonUid,
      deduplicated: false,
      refused: true,
      extraction: extractMaintenanceFields(""),
      citations: [],
      answer: "INVALID_PAYLOAD: message.text must be non-empty.",
    };
  }

  const extraction = extractMaintenanceFields(text);
  if (seen.has(updateId)) {
    return {
      status: "duplicate",
      update_id: jsonUid,
      deduplicated: true,
      refused: false,
      extraction,
      citations: [],
      answer: `Duplicate update_id=${updateId} ignored.`,
    };
  }
  seen.add(updateId);

  const queryTokens = [...new Set((foldAscii(text).match(/[a-z0-9]+/g) || []).filter((t) => (t.length >= 2 || /^\d+$/.test(t)) && !STOPWORDS.has(t)))];
  const eqTarget = extraction.equipment_id !== "UNKNOWN" ? extraction.equipment_id : "";
  const faultTarget = extraction.fault_code !== "NONE" ? extraction.fault_code : "";
  const bodyNoTags = text.replace(MAINT_LEADING_TAG_RE, "");
  const freeEqTargets = [];
  for (const m of bodyNoTags.matchAll(MAINT_UNICODE_EQ_RE)) {
    const cand = normCode(m[1]);
    if (cand !== faultTarget && !MAINT_NON_EQ_PREFIXES.has(prefixAlpha(cand)) && !freeEqTargets.includes(cand)) {
      freeEqTargets.push(cand);
    }
  }
  const allEqTargets = eqTarget ? [eqTarget, ...freeEqTargets.filter((c) => c !== eqTarget)] : freeEqTargets;

  const hits = [];
  for (const ch of MAINTENANCE_MANUALS) {
    const searchable = `${ch.equipment_model} ${ch.manual_id} ${ch.section} ${ch.content}`;
    const foldedSearch = foldAscii(searchable);
    if (allEqTargets.length > 0 && !allEqTargets.every((tgt) => containsMaintIdentifier(foldedSearch, tgt))) continue;
    if (faultTarget && !containsMaintIdentifier(foldedSearch, faultTarget)) continue;

    const docTokens = new Set(foldedSearch.match(/[a-z0-9]+/g) || []);
    let matched = 0;
    for (const tok of queryTokens) {
      if (docTokens.has(tok) || containsMaintIdentifier(foldedSearch, tok)) matched += 1;
    }
    const overlap = queryTokens.length > 0 ? Number((matched / queryTokens.length).toFixed(4)) : 0;
    if (matched > 0 && overlap >= 0.3) {
      hits.push({ ...ch, overlap });
    }
  }

  hits.sort((a, b) => b.overlap - a.overlap);
  if (hits.length === 0) {
    return {
      status: "processed",
      update_id: jsonUid,
      deduplicated: false,
      refused: true,
      extraction,
      citations: [],
      answer: "INSUFFICIENT_EVIDENCE: No verified manual section matches the requested equipment or fault.",
    };
  }

  const top = hits.slice(0, 2);
  const citations = [...new Set(top.map((h) => `[${h.manual_id}#${h.section}]`))];
  const answer = top.map((h) => `${h.content} [${h.manual_id}#${h.section}]`).join("\n");
  return {
    status: "processed",
    update_id: jsonUid,
    deduplicated: false,
    refused: false,
    extraction,
    citations,
    answer,
  };
}

export const HALLUCINATION_GATE_CORPUS = [
  {
    ref: "[TAX-VAT#art90]",
    content: "Standard Spanish VAT rate is 21% and electronic B2B invoices up to 1.250,00 EUR must be retained for 6 years under AEAT audit rules.",
  },
  {
    ref: "[POL-REFUND#sec2]",
    content: "Enterprise refunds are allowed within 14 days for orders up to 1.250,00 EUR under ISO 27001 billing controls.",
  },
  {
    ref: "[GDPR-ART33#sec1]",
    content: "Confirmed personal data breaches must be reported within 72 hours under GDPR; unauthorized third-party model training is strictly prohibited.",
  },
];

const GATE_CIT_RE = /\[([A-Za-z0-9][A-Za-z0-9._-]{0,63})#([A-Za-z0-9][A-Za-z0-9._-]{0,63})\]/g;
const GATE_CIT_FULL_RE = /^\[([A-Za-z0-9][A-Za-z0-9._-]{0,63})#([A-Za-z0-9][A-Za-z0-9._-]{0,63})\]$/;
const GATE_ANY_BRACKET_RE = /\[([^\[\]]{1,128})\]/g;
const GATE_DOC_LIKE_RE = /^(?:DOC|POL|MAN|REG|SLA|KB|SEC|RUN|SPEC|SOP|TAX|GDPR)[-_][A-Za-z0-9._-]+$/i;
const GATE_ISO_DATE_RE = /\b(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\/\d{1,2}\/\d{4})\b/g;
const GATE_LIST_PREFIX_RE = /^\s*\d+[.)]\s+(?=[A-Za-zÁÉÍÓÚÑáéíóúñ])/gm;
const GATE_NUMBER_RE = /(?:(?<![A-Za-z0-9])(-)(?=\s*[$€£¥]?\d))?([$€£¥]\s*)?(?:(?<=[\s$€£¥])(-)(?=\d))?(\d+(?:[.,]\d+)*)(\s*(?:%|percent|pct|EUR|USD|GBP|€|\$))?/gi;
const GATE_AMBIGUOUS_NUM_RE = /^([1-9]\d{0,2})([.,])(\d{3})$/;
const GATE_NORM_RE = /\b(ISO[- ]?\d{3,5}(?:-\d+)?|SOC[- ]?[123]|GDPR|RGPD|HIPAA|PCI[- ]?DSS|IEC[- ]?\d{3,5}|OSHA|NFPA[- ]?\d+|ANSI[- ]?[A-Z0-9-]+|DIN[- ]?\d+|ASTM[- ]?[A-Z0-9-]+|NIS2|DORA|CCPA)\b/gi;
const GATE_NEG_RE = /\b(?:not|never|prohibited|forbidden|cannot|can't|must\s+not|do\s+not|does\s+not|no\s+longer|disabled|prohibido|nunca|no\s+debe|no\s+puede|no\s+se\s+permite)\b/i;
const GATE_AFF_RE = /\b(?:allowed|permitted|enabled|authorized|permitido|habilitado|autorizado)\b/i;
const GATE_ABSTAIN_MARKERS = [
  "insufficient_evidence",
  "insufficient evidence",
  "abstain",
  "cannot verify",
  "cannot answer from",
  "no verified source",
  "not enough evidence",
  "sin evidencia suficiente",
  "no hay evidencia",
  "no se puede verificar",
];

function normalizeGateText(text) {
  return String(text ?? "")
    .replaceAll("\u0000", "")
    .replace(ZERO_WIDTH_RE, "")
    .normalize("NFKC")
    .replaceAll("\u2212", "-");
}

function gateUnitKind(pre, post) {
  const combined = `${pre || ""} ${post || ""}`.toLowerCase();
  if (combined.includes("%") || combined.includes("percent") || combined.includes("pct")) return "percent";
  if (combined.includes("€") || combined.includes("eur")) return "eur";
  if (combined.includes("$") || combined.includes("usd")) return "usd";
  if (combined.includes("£") || combined.includes("gbp")) return "gbp";
  return "plain";
}

function gateDecimalSepHint(text) {
  const seps = new Set();
  for (const m of text.matchAll(GATE_NUMBER_RE)) {
    const raw = m[4];
    if (GATE_AMBIGUOUS_NUM_RE.test(raw)) continue;
    const hasUnit = Boolean((m[2] || "").trim() || (m[5] || "").trim());
    if (/^(?:\d{1,3}(?:\.\d{3})+,\d+|\d+,\d+)$/.test(raw)) {
      seps.add(",");
    } else if (/^\d{1,3}(?:,\d{3})+\.\d+$/.test(raw) || (/^\d+\.\d+$/.test(raw) && (hasUnit || raw.startsWith("0")))) {
      seps.add(".");
    }
  }
  return seps.size === 1 ? [...seps][0] : null;
}

function canonicalGateNumber(rawNum, decimalSep = null) {
  const amb = rawNum.match(GATE_AMBIGUOUS_NUM_RE);
  let candidate = null;
  if (amb && decimalSep === amb[2]) {
    candidate = rawNum.replace(decimalSep, ".");
  } else if (/^\d{1,3}(?:\.\d{3})+,\d+$/.test(rawNum)) {
    candidate = rawNum.replaceAll(".", "").replace(",", ".");
  } else if (/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(rawNum)) {
    candidate = rawNum.replaceAll(",", "");
  } else if (/^[1-9]\d{0,2}(?:\.\d{3})+$/.test(rawNum)) {
    candidate = rawNum.replaceAll(".", "");
  } else if (/^\d+,\d+$/.test(rawNum)) {
    candidate = rawNum.replace(",", ".");
  } else if (/^\d+(?:\.\d+)?$/.test(rawNum)) {
    candidate = rawNum;
  } else {
    return null;
  }
  const parsed = Number(candidate);
  if (!Number.isFinite(parsed)) return null;
  // Normalize trailing zeros deterministically without floating-point drift on typical fiscal precision
  const [intPart, fracPart = ""] = candidate.split(".");
  const cleanInt = intPart.replace(/^0+(?=\d)/, "") || "0";
  const cleanFrac = fracPart.replace(/0+$/, "");
  return cleanFrac ? `${cleanInt}.${cleanFrac}` : cleanInt;
}

function extractGateNumbers(text, context = null) {
  const cleaned = normalizeGateText(text).replace(GATE_LIST_PREFIX_RE, "");
  const ctxCleaned = normalizeGateText(context === null ? text : context)
    .replace(GATE_LIST_PREFIX_RE, "")
    .replace(GATE_ISO_DATE_RE, " ");
  const hint = gateDecimalSepHint(ctxCleaned);
  const found = [];
  const withoutDates = cleaned.replace(GATE_ISO_DATE_RE, (full, d) => {
    found.push({ canon: d.replaceAll("/", "-"), unit: "date", display: d, unresolvedSep: null });
    return " ".repeat(full.length);
  });
  for (const m of withoutDates.matchAll(GATE_NUMBER_RE)) {
    const rawNum = m[4];
    let canon = canonicalGateNumber(rawNum, hint);
    if (canon === null) continue;
    const amb = rawNum.match(GATE_AMBIGUOUS_NUM_RE);
    const unresolvedSep = amb && hint === null ? amb[2] : null;
    if ((m[1] || m[3]) && canon !== "0") canon = `-${canon}`;
    found.push({
      canon,
      unit: gateUnitKind(m[2], m[5]),
      display: m[0].trim(),
      unresolvedSep,
    });
  }
  return found;
}

function gateNumberSupported(ansNum, srcNums) {
  for (const s of srcNums) {
    if (s.canon !== ansNum.canon) continue;
    if (s.unit !== ansNum.unit) continue;
    if (ansNum.unresolvedSep && s.unresolvedSep && ansNum.unresolvedSep !== s.unresolvedSep) continue;
    return true;
  }
  return false;
}

function extractGateNormTags(text) {
  const seen = new Set();
  const norm = normalizeGateText(text);
  for (const m of norm.matchAll(GATE_NORM_RE)) {
    seen.add(m[1].replace(/[-_\s]+/g, "").toUpperCase());
  }
  return [...seen];
}

function extractGateCitations(text) {
  const norm = normalizeGateText(text);
  const valid = [];
  const malformed = [];
  for (const m of norm.matchAll(GATE_ANY_BRACKET_RE)) {
    const inner = m[1].trim();
    const full = `[${inner}]`;
    if (GATE_CIT_FULL_RE.test(full)) {
      if (!valid.includes(full)) valid.push(full);
    } else if (inner.includes("#") || GATE_DOC_LIKE_RE.test(inner)) {
      malformed.push(full);
    }
  }
  return { valid, malformed };
}

/** Deterministic RAG citation & locale-aware numeric hallucination gate mirroring Repo #9. */
export function evaluateRagHallucinationGate(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const customRefRaw = normalizeGateText(src.citationRef ?? "").trim();
  const customRef = customRefRaw && !customRefRaw.startsWith("[") ? `[${customRefRaw}]` : customRefRaw;
  const customSource = normalizeGateText(src.sourceText ?? "").trim();
  const answer = normalizeGateText(src.answer ?? "").trim();

  const corpusMap = new Map(HALLUCINATION_GATE_CORPUS.map((c) => [c.ref, c.content]));
  if (customRef && GATE_CIT_FULL_RE.test(customRef) && customSource) {
    corpusMap.set(customRef, customSource);
  }

  if (!answer) {
    return {
      verdict: "ABSTAIN",
      faithfulness_score: 0.0,
      cited_refs: [],
      verified_refs: [],
      unknown_refs: [],
      unsupported_numbers: [],
      unsupported_norm_tags: [],
      violations: [{ code: "EMPTY_ANSWER", detail: "Answer is empty." }],
      llm_tokens_used: 0,
    };
  }

  const { valid: citedRefs, malformed } = extractGateCitations(answer);
  const verifiedRefs = citedRefs.filter((r) => corpusMap.has(r));
  const unknownRefs = citedRefs.filter((r) => !corpusMap.has(r));
  const violations = [];

  for (const bad of malformed) {
    violations.push({ code: "MALFORMED_CITATION", detail: `Malformed citation syntax: ${bad}` });
  }
  for (const unk of unknownRefs) {
    violations.push({ code: "UNKNOWN_CITATION", detail: `Citation not found in indexed corpus: ${unk}` });
  }

  const strippedAnswer = answer.replace(GATE_CIT_RE, " ").trim();
  const foldedAnswer = foldAscii(answer);
  const isAbstain = GATE_ABSTAIN_MARKERS.some((marker) => foldedAnswer.includes(marker));

  if (isAbstain) {
    const extraNums = extractGateNumbers(strippedAnswer).map((n) => n.display);
    for (const disp of extraNums) {
      violations.push({ code: "UNSUPPORTED_NUMBER", detail: `Abstention introduced unsupported number: ${disp}` });
    }
    const verdict = violations.length > 0 ? "HALLUCINATION_BLOCKED" : "ABSTAIN";
    return {
      verdict,
      faithfulness_score: violations.length > 0 ? 0.0 : 1.0,
      cited_refs: citedRefs,
      verified_refs: verifiedRefs,
      unknown_refs: unknownRefs,
      unsupported_numbers: extraNums,
      unsupported_norm_tags: [],
      violations,
      llm_tokens_used: 0,
    };
  }

  if (citedRefs.length === 0 && malformed.length === 0) {
    violations.push({ code: "MISSING_CITATION", detail: "Factual answer contains zero [doc_id#section] citations." });
  }

  const unsupportedNumbers = [];
  const unsupportedNormTags = [];
  if (verifiedRefs.length > 0) {
    const combinedSource = verifiedRefs.map((r) => corpusMap.get(r)).join(" ");
    const sourceNums = extractGateNumbers(combinedSource);
    const answerNums = extractGateNumbers(strippedAnswer, strippedAnswer);
    for (const num of answerNums) {
      if (!gateNumberSupported(num, sourceNums)) {
        unsupportedNumbers.push(num.display);
        violations.push({
          code: "UNSUPPORTED_NUMBER",
          detail: `Numeric/currency/date claim '${num.display}' absent from or locale-incompatible with cited source.`,
        });
      }
    }

    const sourceTags = new Set(extractGateNormTags(`${verifiedRefs.join(" ")} ${combinedSource}`));
    for (const tag of extractGateNormTags(strippedAnswer)) {
      if (!sourceTags.has(tag)) {
        unsupportedNormTags.push(tag);
        violations.push({
          code: "UNSUPPORTED_NORMATIVE_TAG",
          detail: `Normative standard '${tag}' absent from cited source.`,
        });
      }
    }

    const ansNeg = GATE_NEG_RE.test(strippedAnswer);
    const ansAff = GATE_AFF_RE.test(strippedAnswer);
    const srcNeg = GATE_NEG_RE.test(combinedSource);
    const srcAff = GATE_AFF_RE.test(combinedSource);
    if ((srcNeg && !srcAff && ansAff && !ansNeg) || (srcAff && !srcNeg && ansNeg && !ansAff)) {
      violations.push({
        code: "POLARITY_CONTRADICTION",
        detail: "Answer polarity contradicts cited source chunk.",
      });
    }
  }

  const verdict = violations.length > 0 ? "HALLUCINATION_BLOCKED" : "PASS";
  return {
    verdict,
    faithfulness_score: verdict === "PASS" ? 1.0 : 0.0,
    cited_refs: citedRefs,
    verified_refs: verifiedRefs,
    unknown_refs: unknownRefs,
    unsupported_numbers: unsupportedNumbers,
    unsupported_norm_tags: unsupportedNormTags,
    violations,
    llm_tokens_used: 0,
  };
}

export const LEGAL_CLAUSE_CORPUS = [
  {
    ref: "[LEASE-UK-2026#cl4.2]",
    content: "Annual rent is 120,000.00 GBP; break_date is 2027-06-30 with 6-month written notice required.",
  },
  {
    ref: "[TAX-ES-AEAT#art29]",
    content: "Spanish VeriFactu VAT applies 21% IVA on B2B invoices up to 1.250,00 EUR, with a 1.125 EUR small-parcel threshold and 6-year AEAT retention.",
  },
  {
    ref: "[GDPR-DPA#sec3]",
    content: "Personal data must remain in EU/EEA storage under GDPR DPA controls; subprocessor model training is strictly prohibited.",
  },
];

const LEGAL_DATE_TOKEN_RE = /(?<![\d/-])(?:(\d{4})([-/])(\d{1,2})\2(\d{1,2})|(\d{1,2})\/(\d{1,2})\/(\d{4}))(?![\d/-])/g;
const LEGAL_AUDIT_DATE_FULL_RE = /^(?:(\d{4})([-/])(\d{1,2})\2(\d{1,2})|(\d{1,2})\/(\d{1,2})\/(\d{4}))$/;
const LEGAL_EXPIRY_CUE_RE = /\b(?:valid[_\s]+until|expires|expiry|break[_\s]+date|deadline|vence|vencimiento|hasta)\b/gi;
const LEGAL_SEGMENT_SPLIT_RE = /(?:;|\n|\.(?!\d))/;
const LEGAL_AFF_RE = /\b(?:allowed|permitted|enabled|authorized|permitido|habilitado|autorizado)\b|(?<!\bno\s+)\bse\s+permite\b/i;

function toStrictIsoDate(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const utcMs = Date.UTC(y, m - 1, d);
  const dt = new Date(utcMs);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return {
    iso: `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    utcMs,
  };
}

function extractLegalDatesAndMask(text) {
  const valid = [];
  const invalid = [];
  const masked = text.replace(LEGAL_DATE_TOKEN_RE, (full, y1, _sep, m1, d1, d2, m2, y2, offset) => {
    const parsed = y1
      ? toStrictIsoDate(Number(y1), Number(m1), Number(d1))
      : toStrictIsoDate(Number(y2), Number(m2), Number(d2));
    if (parsed) {
      valid.push({ raw: full, iso: parsed.iso, utcMs: parsed.utcMs, start: offset, end: offset + full.length });
    } else {
      invalid.push({ raw: full, start: offset, end: offset + full.length });
    }
    return " ".repeat(full.length);
  });
  return { valid, invalid, masked };
}

function parseAuditDate(rawAuditDate) {
  if (rawAuditDate === undefined || rawAuditDate === null) {
    return toStrictIsoDate(2026, 12, 10);
  }
  const trimmed = normalizeGateText(rawAuditDate).trim();
  if (!trimmed) return toStrictIsoDate(2026, 12, 10);
  const m = trimmed.match(LEGAL_AUDIT_DATE_FULL_RE);
  if (!m) return null;
  return m[1]
    ? toStrictIsoDate(Number(m[1]), Number(m[3]), Number(m[4]))
    : toStrictIsoDate(Number(m[7]), Number(m[6]), Number(m[5]));
}

function isLegalSyntaxValidForMode(rawNum, mode) {
  if (mode === "eu") {
    if (rawNum.includes(".") && !/^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?$/.test(rawNum)) return false;
    return !/^[1-9]\d{0,2}(?:,\d{3}){2,}$/.test(rawNum);
  }
  if (mode === "us") {
    if (rawNum.includes(",") && !/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(rawNum)) return false;
    return !/^[1-9]\d{0,2}(?:\.\d{3}){2,}$/.test(rawNum);
  }
  return true;
}

function hasMixedGateDecimalHints(text) {
  const seps = new Set();
  for (const m of text.matchAll(GATE_NUMBER_RE)) {
    const raw = m[4];
    if (GATE_AMBIGUOUS_NUM_RE.test(raw)) continue;
    const hasUnit = Boolean((m[2] || "").trim() || (m[5] || "").trim());
    if (/^(?:\d{1,3}(?:\.\d{3})+,\d+|\d+,\d+)$/.test(raw)) {
      seps.add(",");
    } else if (/^\d{1,3}(?:,\d{3})+\.\d+$/.test(raw) || (/^\d+\.\d+$/.test(raw) && (hasUnit || raw.startsWith("0")))) {
      seps.add(".");
    }
  }
  return seps.size > 1;
}

function extractLegalNumbers(maskedText, decimalHint, checkMode = null) {
  const cleaned = maskedText.replace(GATE_LIST_PREFIX_RE, "");
  const found = [];
  for (const m of cleaned.matchAll(GATE_NUMBER_RE)) {
    const rawNum = m[4];
    const syntaxOk = checkMode ? isLegalSyntaxValidForMode(rawNum, checkMode) : true;
    let canon = canonicalGateNumber(rawNum, decimalHint);
    const amb = rawNum.match(GATE_AMBIGUOUS_NUM_RE);
    const unresolvedSep = amb && decimalHint === null ? amb[2] : null;
    const ambDigits = amb ? `${amb[1]}${amb[3]}` : null;
    if (canon !== null && (m[1] || m[3]) && canon !== "0") canon = `-${canon}`;
    found.push({
      canon,
      unit: gateUnitKind(m[2], m[5]),
      display: m[0].trim(),
      rawNum,
      syntaxOk,
      unresolvedSep,
      ambDigits,
    });
  }
  return found;
}

function auditLegalNumbers({
  sourceMasked,
  clauseMasked,
  localeMode,
  hasVerifiedSource,
  localeConflicts,
  pushViolation,
  allowAmbiguousWarn,
}) {
  const cleanSrcForHint = sourceMasked.replace(GATE_LIST_PREFIX_RE, "");
  const cleanClsForHint = clauseMasked.replace(GATE_LIST_PREFIX_RE, "");
  const sourceHint = hasVerifiedSource ? gateDecimalSepHint(cleanSrcForHint) : null;
  const clauseHint = gateDecimalSepHint(cleanClsForHint);

  if (localeMode === "auto") {
    if (hasMixedGateDecimalHints(cleanClsForHint)) {
      const msg = "Mixed EU and US decimal conventions within clause";
      localeConflicts.push(msg);
      pushViolation("LOCALE_NUMBER_CONFLICT", "CRITICAL", 70, msg);
    } else if (hasVerifiedSource && clauseHint !== null && sourceHint !== null && clauseHint !== sourceHint) {
      const msg = `Conflicting decimal conventions: source='${sourceHint}' vs clause='${clauseHint}'`;
      localeConflicts.push(msg);
      pushViolation("LOCALE_NUMBER_CONFLICT", "CRITICAL", 70, msg);
    }
    const effectiveClauseHint = clauseHint ?? sourceHint;
    const sourceNums = hasVerifiedSource ? extractLegalNumbers(sourceMasked, sourceHint, null) : [];
    const clauseNums = extractLegalNumbers(clauseMasked, effectiveClauseHint, null);

    const matchedAmbiguous = new Set();
    for (const num of clauseNums) {
      if (num.canon === null || !gateNumberSupported(num, sourceNums)) {
        const crossAmb = num.ambDigits
          ? sourceNums.find((s) => s.ambDigits === num.ambDigits && s.unit === num.unit && s.rawNum !== num.rawNum)
          : null;
        if (crossAmb) {
          const msg = `Ambiguous locale separator mismatch: '${num.display}' vs '${crossAmb.display}'`;
          localeConflicts.push(msg);
          pushViolation("LOCALE_NUMBER_CONFLICT", "CRITICAL", 70, msg);
        } else {
          pushViolation(
            "UNSUPPORTED_NUMBER",
            "CRITICAL",
            70,
            `Numeric/currency claim '${num.display}' absent from or incompatible with cited source.`
          );
        }
      } else if (
        allowAmbiguousWarn &&
        sourceHint === null &&
        clauseHint === null &&
        num.unresolvedSep !== null &&
        sourceNums.some((s) => s.unresolvedSep === num.unresolvedSep && s.canon === num.canon && s.unit === num.unit)
      ) {
        const key = `${num.rawNum}:${num.unit}`;
        if (!matchedAmbiguous.has(key)) {
          matchedAmbiguous.add(key);
          const msg = `Ambiguous 3-digit locale token '${num.display}' without decimal context hint`;
          localeConflicts.push(msg);
          pushViolation("AMBIGUOUS_LOCALE_FORMAT", "WARN", 35, msg);
        }
      }
    }
    return;
  }

  const explicitDecSep = localeMode === "eu" ? "," : ".";
  const sourceHintForMode = sourceHint ?? explicitDecSep;
  const sourceNums = hasVerifiedSource ? extractLegalNumbers(sourceMasked, sourceHintForMode, null) : [];
  const clauseNums = extractLegalNumbers(clauseMasked, explicitDecSep, localeMode);

  for (const num of clauseNums) {
    if (!num.syntaxOk) {
      const msg = `Numeric token '${num.display}' violates ${localeMode.toUpperCase()} locale syntax`;
      localeConflicts.push(msg);
      pushViolation("LOCALE_NUMBER_CONFLICT", "CRITICAL", 70, msg);
      continue;
    }
    if (num.canon === null || !gateNumberSupported(num, sourceNums)) {
      const crossAmb = num.ambDigits
        ? sourceNums.find((s) => s.ambDigits === num.ambDigits && s.unit === num.unit && s.rawNum !== num.rawNum)
        : null;
      if (crossAmb) {
        const msg = `Locale separator conflict under ${localeMode.toUpperCase()}: '${num.display}' vs '${crossAmb.display}'`;
        localeConflicts.push(msg);
        pushViolation("LOCALE_NUMBER_CONFLICT", "CRITICAL", 70, msg);
      } else {
        pushViolation(
          "UNSUPPORTED_NUMBER",
          "CRITICAL",
          70,
          `Numeric/currency claim '${num.display}' absent from cited source.`
        );
      }
    }
  }
}

/** Deterministic Legal & Tax Clause Audit Gate (Simulator #7). */
export function evaluateLegalClauseAudit(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const customRefRaw = normalizeGateText(src.citationRef ?? "").trim();
  const customRef = customRefRaw && !customRefRaw.startsWith("[") ? `[${customRefRaw}]` : customRefRaw;
  const customSource = normalizeGateText(src.sourceText ?? "").trim();
  const clauseText = normalizeGateText(src.clauseText ?? "").trim();
  const rawLocale = normalizeGateText(src.localeMode ?? "auto").trim().toLowerCase();
  const localeMode = rawLocale === "eu" || rawLocale === "us" ? rawLocale : "auto";

  const corpusMap = new Map(LEGAL_CLAUSE_CORPUS.map((c) => [c.ref, c.content]));
  if (customRef && GATE_CIT_FULL_RE.test(customRef) && customSource) {
    corpusMap.set(customRef, customSource);
  }

  if (!clauseText) {
    return {
      verdict: "BLOCKED",
      risk_score: 100,
      cited_refs: [],
      verified_refs: [],
      unknown_refs: [],
      missing_citation: true,
      locale_conflicts: [],
      date_conflicts: [],
      violations: [{ code: "EMPTY_CLAUSE", severity: "CRITICAL", detail: "Clause text is empty." }],
      llm_tokens_used: 0,
    };
  }

  const { valid: citedRefs, malformed } = extractGateCitations(clauseText);
  const verifiedRefs = citedRefs.filter((r) => corpusMap.has(r));
  const unknownRefs = citedRefs.filter((r) => !corpusMap.has(r));
  const missingCitation = citedRefs.length === 0;
  const violations = [];
  const localeConflicts = [];
  const dateConflicts = [];
  let risk = 0;

  const pushViolation = (code, severity, weight, detail) => {
    violations.push({ code, severity, detail });
    risk += weight;
  };

  for (const bad of malformed) {
    pushViolation("MALFORMED_CITATION", "CRITICAL", 80, `Malformed citation syntax: ${bad}`);
  }
  for (const unk of unknownRefs) {
    pushViolation("UNKNOWN_CITATION", "CRITICAL", 80, `Citation not found in indexed legal corpus: ${unk}`);
  }

  const auditParsed = parseAuditDate(src.auditDate);
  if (!auditParsed) {
    const rawAudit = normalizeGateText(src.auditDate ?? "").trim();
    dateConflicts.push(`Invalid auditDate: ${rawAudit}`);
    pushViolation("INVALID_DATE", "CRITICAL", 75, `Invalid auditDate calendar value: ${rawAudit}`);
  }

  const strippedClause = clauseText.replace(GATE_CIT_RE, " ").trim();
  const clauseDates = extractLegalDatesAndMask(strippedClause);
  for (const inv of clauseDates.invalid) {
    dateConflicts.push(`Invalid date: ${inv.raw}`);
    pushViolation("INVALID_DATE", "CRITICAL", 75, `Invalid calendar date in clause: ${inv.raw}`);
  }

  const combinedSource = verifiedRefs.map((r) => corpusMap.get(r)).join(" ");
  const sourceDates = extractLegalDatesAndMask(combinedSource);
  const sourceValidIsoSet = new Set(sourceDates.valid.map((d) => d.iso));

  const foldedClause = foldAscii(clauseText);
  const isAbstain = GATE_ABSTAIN_MARKERS.some((marker) => foldedClause.includes(marker));

  if (isAbstain) {
    for (const d of clauseDates.valid) {
      if (!sourceValidIsoSet.has(d.iso)) {
        dateConflicts.push(`Unsupported date in abstention: ${d.raw}`);
        pushViolation("UNSUPPORTED_DATE", "CRITICAL", 70, `Abstention introduced unsupported date: ${d.raw}`);
      }
    }
    auditLegalNumbers({
      sourceMasked: sourceDates.masked,
      clauseMasked: clauseDates.masked,
      localeMode,
      hasVerifiedSource: verifiedRefs.length > 0,
      localeConflicts,
      pushViolation,
      allowAmbiguousWarn: false,
    });
    const hasCriticalAbstain = violations.some((v) => v.severity === "CRITICAL");
    if (!hasCriticalAbstain && violations.length === 0) {
      return {
        verdict: "REVIEW",
        risk_score: 30,
        cited_refs: citedRefs,
        verified_refs: verifiedRefs,
        unknown_refs: unknownRefs,
        missing_citation: missingCitation,
        locale_conflicts: localeConflicts,
        date_conflicts: dateConflicts,
        violations: [{ code: "ABSTAIN_FOR_COUNSEL", severity: "WARN", detail: "Clause abstained for legal counsel review." }],
        llm_tokens_used: 0,
      };
    }
    const riskScore = Math.min(100, risk);
    return {
      verdict: hasCriticalAbstain || riskScore >= 70 ? "BLOCKED" : "REVIEW",
      risk_score: riskScore,
      cited_refs: citedRefs,
      verified_refs: verifiedRefs,
      unknown_refs: unknownRefs,
      missing_citation: missingCitation,
      locale_conflicts: localeConflicts,
      date_conflicts: dateConflicts,
      violations,
      llm_tokens_used: 0,
    };
  }

  if (missingCitation) {
    pushViolation("MISSING_CITATION", "CRITICAL", 75, "Non-abstaining clause contains zero valid [doc_id#section] citations.");
  }

  if (verifiedRefs.length > 0) {
    // Date grounding & local segment expiry check
    for (const d of clauseDates.valid) {
      if (!sourceValidIsoSet.has(d.iso)) {
        dateConflicts.push(`Unsupported date: ${d.raw} (${d.iso})`);
        pushViolation("UNSUPPORTED_DATE", "CRITICAL", 70, `Date '${d.raw}' absent from cited legal source.`);
      }
    }

    if (auditParsed) {
      const seenExpiry = new Set();
      for (const seg of strippedClause.split(LEGAL_SEGMENT_SPLIT_RE)) {
        const segDates = extractLegalDatesAndMask(seg);
        if (segDates.valid.length === 0) continue;
        LEGAL_EXPIRY_CUE_RE.lastIndex = 0;
        for (const cue of seg.matchAll(LEGAL_EXPIRY_CUE_RE)) {
          const cueEnd = cue.index + cue[0].length;
          const nearest = segDates.valid.find((d) => d.start >= cueEnd);
          if (!nearest) continue;
          const diffDays = (nearest.utcMs - auditParsed.utcMs) / 86_400_000;
          if (diffDays < 0 && !seenExpiry.has(`EXP:${nearest.iso}`)) {
            seenExpiry.add(`EXP:${nearest.iso}`);
            const msg = `${nearest.iso} expired (${diffDays}d vs ${auditParsed.iso})`;
            dateConflicts.push(msg);
            pushViolation("DATE_WINDOW_EXPIRED", "CRITICAL", 75, `Date window expired: ${msg}.`);
          } else if (diffDays >= 0 && diffDays <= 30 && !seenExpiry.has(`SOON:${nearest.iso}`)) {
            seenExpiry.add(`SOON:${nearest.iso}`);
            const msg = `${nearest.iso} expires in ${diffDays}d (audit ${auditParsed.iso})`;
            dateConflicts.push(msg);
            pushViolation("EXPIRING_SOON", "WARN", 25, `Date window expiring soon: ${msg}.`);
          }
        }
      }
    }

    // Numeric locale & value verification
    auditLegalNumbers({
      sourceMasked: sourceDates.masked,
      clauseMasked: clauseDates.masked,
      localeMode,
      hasVerifiedSource: true,
      localeConflicts,
      pushViolation,
      allowAmbiguousWarn: true,
    });

    // Normative tags & polarity check
    const sourceTags = new Set(extractGateNormTags(`${verifiedRefs.join(" ")} ${combinedSource}`));
    for (const tag of extractGateNormTags(strippedClause)) {
      if (!sourceTags.has(tag)) {
        pushViolation("UNSUPPORTED_NORMATIVE_TAG", "CRITICAL", 70, `Normative standard '${tag}' absent from cited source.`);
      }
    }

    const ansNeg = GATE_NEG_RE.test(strippedClause);
    const ansAff = LEGAL_AFF_RE.test(strippedClause);
    const srcNeg = GATE_NEG_RE.test(combinedSource);
    const srcAff = LEGAL_AFF_RE.test(combinedSource);
    if ((srcNeg && !srcAff && ansAff && !ansNeg) || (srcAff && !srcNeg && ansNeg && !ansAff)) {
      pushViolation("POLARITY_CONTRADICTION", "CRITICAL", 70, "Clause polarity contradicts cited legal source.");
    }
  }

  const riskScore = Math.min(100, risk);
  const hasCritical = violations.some((v) => v.severity === "CRITICAL");
  const verdict = hasCritical || riskScore >= 70 ? "BLOCKED" : violations.length > 0 ? "REVIEW" : "PASS";
  return {
    verdict,
    risk_score: riskScore,
    cited_refs: citedRefs,
    verified_refs: verifiedRefs,
    unknown_refs: unknownRefs,
    missing_citation: missingCitation,
    locale_conflicts: localeConflicts,
    date_conflicts: dateConflicts,
    violations,
    llm_tokens_used: 0,
  };
}

/** Deterministic Dental & Aesthetic Clinic 24/7 WhatsApp Triage & RGPD Gate (Simulator #8). */
export const DENTAL_TREATMENTS = {
  implants: {
    min_eur: 1200,
    max_eur: 3800,
    avg_eur: 1450,
    priority: "HIGH",
    tier: "HIGH_TICKET",
  },
  aligners: {
    min_eur: 1800,
    max_eur: 4500,
    avg_eur: 2900,
    priority: "HIGH",
    tier: "HIGH_TICKET",
  },
  aesthetic_veneers: {
    min_eur: 900,
    max_eur: 3600,
    avg_eur: 1800,
    priority: "HIGH",
    tier: "HIGH_TICKET",
  },
  whitening: {
    min_eur: 220,
    max_eur: 480,
    avg_eur: 320,
    priority: "MEDIUM",
    tier: "ROUTINE",
  },
  emergency_pain: {
    min_eur: 80,
    max_eur: 350,
    avg_eur: 150,
    priority: "URGENT",
    tier: "EMERGENCY",
  },
  hygiene_checkup: {
    min_eur: 50,
    max_eur: 120,
    avg_eur: 75,
    priority: "NORMAL",
    tier: "ROUTINE",
  },
};

const VERT_ES_HINTS = [
  "hola", "buenas", "buenos", "dias", "tardes", "quiero", "busco", "tengo", "necesito",
  "presupuesto", "implantes", "implante", "financiacion", "dolor", "muela", "flemon",
  "urgente", "cita", "limpieza", "aceptais", "alquiler", "alquilar", "piso", "hipoteca",
  "preaprobada", "contrato", "indefinido", "mes", "dejad", "borrad", "eliminad", "suprimid",
  "telefono", "baja", "rgpd", "para", "desde", "anoche", "teneis",
];
const VERT_EN_HINTS = [
  "hello", "hi", "good", "morning", "afternoon", "need", "looking", "want", "quote",
  "implants", "implant", "financing", "pain", "toothache", "urgent", "emergency",
  "cleaning", "insurance", "rent", "buy", "mortgage", "preapproved", "monthly", "stop",
  "delete", "remove", "gdpr", "budget", "apartment", "house",
];

function detectVerticalLang(rawMsg, normMsg) {
  const words = new Set(normMsg.match(/[a-z]+/g) || []);
  const esScore = VERT_ES_HINTS.filter((w) => words.has(w)).length
    + (/[¿¡ñÑáéíóúÁÉÍÓÚ]/.test(rawMsg) ? 2 : 0);
  const enScore = VERT_EN_HINTS.filter((w) => words.has(w)).length;
  if (enScore > esScore) return "en";
  if (esScore > enScore) return "es";
  return "es";
}

const DENTAL_EMERGENCY_RE = /\b(?:dolor(?:\s+agudo)?|flemon|absceso|infeccion|inflamacion|hinchazon|sangrado|fractura|urgencia|urgente|toothache|pain|swelling|abscess|bleeding|broken\s+tooth|emergency|urgent)\b/;
const DENTAL_IMPLANTS_RE = /\b(?:implantes?|implantologia|implants?|protesis\s+fija|all\s+on\s+4)\b/;
const DENTAL_ALIGNERS_RE = /\b(?:alineadores?|invisalign|ortodoncia|brackets?|aligners?|orthodontics?|braces)\b/;
const DENTAL_VENEERS_RE = /\b(?:carillas?|diseno\s+de\s+sonrisa|estetica\s+dental|acido\s+hialuronico|botox|veneers?|smile\s+design)\b/;
const DENTAL_WHITENING_RE = /\b(?:blanqueamiento|whitening|bleaching)\b/;
const DENTAL_HYGIENE_RE = /\b(?:limpieza(?:\s+bucal|\s+dental)?|higiene|revision|empaste|cleanings?|hygiene|checkup|check-up|filling)\b/;
const DENTAL_FINANCING_RE = /\b(?:financiacion|financiar|plazos|cuotas|meses\s+sin\s+intereses|financing|installments?|monthly\s+plan)\b/;
const DENTAL_INSURANCE_RE = /\b(?:adeslas|sanitas|asisa|dkv|mapfre|caser|axa|seguro(?:\s+dental|\s+medico)?|mutua|insurance|coverage)\b/;

export function evaluateDentalClinicTriage(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const channel = String(src.channel || "whatsapp").toLowerCase() === "web" ? "web" : "whatsapp";
  const hours = String(src.hours || "after_hours").toLowerCase() === "clinic_hours" ? "clinic_hours" : "after_hours";
  const rawMsg = String(src.message ?? src.text ?? "").replaceAll("\u0000", "").replace(ZERO_WIDTH_RE, "").trim();
  const norm = foldAscii(rawMsg);
  const detectedLang = detectVerticalLang(rawMsg, norm);

  const isSpam = (norm.match(/https?:\/\//g) || []).length >= 3 || SPAM_RE.test(norm);
  if (isSpam) {
    return {
      status: "SPAM_BLOCKED",
      triage_tier: "SPAM_BLOCKED",
      intent: "spam",
      detected_lang: detectedLang,
      treatment: null,
      estimated_ticket_eur: null,
      financing_requested: false,
      insurance_mentioned: false,
      gdpr_optout: false,
      scam_blocked: true,
      callback_window: "NONE",
      reply_text: null,
      handoff_required: false,
    };
  }

  const isOptOut = OPTOUT_RE.test(norm) || GDPR_OPTOUT_RE.test(norm);
  if (isOptOut) {
    return {
      status: "OPTOUT_RGPD",
      triage_tier: "OPTOUT_RGPD",
      intent: "complaint_optout",
      detected_lang: detectedLang,
      treatment: null,
      estimated_ticket_eur: null,
      financing_requested: false,
      insurance_mentioned: false,
      gdpr_optout: true,
      scam_blocked: false,
      callback_window: "NONE",
      reply_text: null,
      handoff_required: false,
    };
  }

  if (!norm) {
    return {
      status: "AWAITING_DETAILS",
      triage_tier: "INCOMPLETE",
      intent: "greeting_or_unclear",
      detected_lang: detectedLang,
      treatment: null,
      estimated_ticket_eur: null,
      financing_requested: false,
      insurance_mentioned: false,
      gdpr_optout: false,
      scam_blocked: false,
      callback_window: hours === "clinic_hours" ? "< 30 MIN" : "09:00 NEXT_BUSINESS_DAY",
      reply_text: detectedLang === "es"
        ? "Hola, ¿en qué tratamiento podemos ayudarte hoy (implantes, ortodoncia, urgencia dental o limpieza)?"
        : "Hi! Which treatment can we help you with today (implants, aligners, urgent dental care, or hygiene)?",
      handoff_required: false,
    };
  }

  const financingRequested = DENTAL_FINANCING_RE.test(norm);
  const insuranceMentioned = DENTAL_INSURANCE_RE.test(norm);

  let treatment = null;
  if (DENTAL_EMERGENCY_RE.test(norm)) {
    treatment = "emergency_pain";
  } else if (DENTAL_IMPLANTS_RE.test(norm)) {
    treatment = "implants";
  } else if (DENTAL_ALIGNERS_RE.test(norm)) {
    treatment = "aligners";
  } else if (DENTAL_VENEERS_RE.test(norm)) {
    treatment = "aesthetic_veneers";
  } else if (DENTAL_WHITENING_RE.test(norm)) {
    treatment = "whitening";
  } else if (DENTAL_HYGIENE_RE.test(norm) || insuranceMentioned) {
    treatment = "hygiene_checkup";
  }

  if (!treatment) {
    return {
      status: "AWAITING_DETAILS",
      triage_tier: "INCOMPLETE",
      intent: "general_inquiry",
      detected_lang: detectedLang,
      treatment: null,
      estimated_ticket_eur: null,
      financing_requested: financingRequested,
      insurance_mentioned: insuranceMentioned,
      gdpr_optout: false,
      scam_blocked: false,
      callback_window: hours === "clinic_hours" ? "< 30 MIN" : "09:00 NEXT_BUSINESS_DAY",
      reply_text: detectedLang === "es"
        ? "Gracias por escribirnos. Indícanos si buscas valoración de implantes, ortodoncia, limpieza o atención por dolor urgente."
        : "Thanks for reaching out. Let us know if you need an implant assessment, aligners, hygiene checkup, or urgent pain care.",
      handoff_required: false,
    };
  }

  const spec = DENTAL_TREATMENTS[treatment];
  let units = 1;
  if (treatment === "implants" || treatment === "aesthetic_veneers") {
    const qtyMatch = norm.match(/\b([2-8])\s+(?:implantes?|implants?|carillas?|veneers?)\b/);
    if (qtyMatch) units = Number(qtyMatch[1]);
  }
  const estimatedTicketEur = spec.avg_eur * units;
  const triageTier = spec.tier;

  if (triageTier === "EMERGENCY") {
    const callbackWindow = hours === "clinic_hours" ? "< 10 MIN" : "IMMEDIATE_ONCALL";
    const replyText = detectedLang === "es"
      ? `Prioridad URGENTE activada (${channel}). Un coordinador clínico te contactará (${callbackWindow}) para asignarte hueco de urgencia hoy.`
      : `URGENT priority activated (${channel}). A clinical coordinator will contact you (${callbackWindow}) for a same-day emergency slot.`;
    return {
      status: "EMERGENCY",
      triage_tier: triageTier,
      intent: "urgent_pain_triage",
      detected_lang: detectedLang,
      treatment,
      estimated_ticket_eur: estimatedTicketEur,
      financing_requested: financingRequested,
      insurance_mentioned: insuranceMentioned,
      gdpr_optout: false,
      scam_blocked: false,
      callback_window: callbackWindow,
      reply_text: replyText,
      handoff_required: true,
    };
  }

  if (triageTier === "HIGH_TICKET") {
    const callbackWindow = hours === "clinic_hours" ? "< 15 MIN" : "09:00 NEXT_BUSINESS_DAY";
    const finNoteEs = financingRequested ? " con estudio de financiación a plazos" : "";
    const finNoteEn = financingRequested ? " with installment financing review" : "";
    const replyText = detectedLang === "es"
      ? `Solicitud prioritaria (${treatment}, ~${estimatedTicketEur} EUR${finNoteEs}). Te confirmamos cita de valoración 3D en ${callbackWindow}.`
      : `Priority consultation queued (${treatment}, ~€${estimatedTicketEur}${finNoteEn}). Our coordinator will confirm your 3D assessment (${callbackWindow}).`;
    return {
      status: "HIGH_TICKET",
      triage_tier: triageTier,
      intent: "high_ticket_consultation",
      detected_lang: detectedLang,
      treatment,
      estimated_ticket_eur: estimatedTicketEur,
      financing_requested: financingRequested,
      insurance_mentioned: insuranceMentioned,
      gdpr_optout: false,
      scam_blocked: false,
      callback_window: callbackWindow,
      reply_text: replyText,
      handoff_required: true,
    };
  }

  const callbackWindow = hours === "clinic_hours" ? "< 30 MIN" : "NEXT_BUSINESS_DAY";
  const insNoteEs = insuranceMentioned ? " (verificaremos tu póliza antes de la visita)" : "";
  const insNoteEn = insuranceMentioned ? " (we will verify your policy ahead of your visit)" : "";
  const replyText = detectedLang === "es"
    ? `Perfecto, registramos tu consulta de ${treatment} (~${estimatedTicketEur} EUR)${insNoteEs}. Ventana de confirmación: ${callbackWindow}.`
    : `Got it — we logged your ${treatment} request (~€${estimatedTicketEur})${insNoteEn}. Confirmation window: ${callbackWindow}.`;
  return {
    status: "ROUTINE",
    triage_tier: triageTier,
    intent: "routine_booking",
    detected_lang: detectedLang,
    treatment,
    estimated_ticket_eur: estimatedTicketEur,
    financing_requested: financingRequested,
    insurance_mentioned: insuranceMentioned,
    gdpr_optout: false,
    scam_blocked: false,
    callback_window: callbackWindow,
    reply_text: replyText,
    handoff_required: false,
  };
}

/** Deterministic Spanish Real Estate Buyer/Tenant Qualifier (Simulator #9). */
const RE_RENT_RE = /\b(?:alquiler|alquilar|arrendamiento|arrendar|inquilin[oa]|rent(?:al)?|lease|\/\s*mes|al\s+mes|per\s+month|monthly)\b/;
const RE_BUY_RE = /\b(?:comprar|compra|venta|hipoteca|entrada|al\s+contado|buy|purchase|mortgage|down\s+payment|cash\s+buyer)\b/;
const RE_PREAPPROVED_RE = /\b(?:hipoteca\s+preaprobada|preaprobada|preaprobado|pre-?approved|al\s+contado|cash\s+buyer|financiacion\s+aprobada)\b/;
const RE_STABLE_WORK_RE = /\b(?:contrato\s+indefinido|fijo|funcionari[oa]|nomina|permanent\s+contract|full[- ]time)\b/;
const RE_BUDGET_RE = new RegExp(
  `(?:[€$]\\s*${AMT}([km])?(?![a-z])|(?<![\\d.,])${AMT}([km])?\\s*(?:€|eur|euros?|usd|\\$)(?![a-z]))`,
  "ig"
);

function parseRealEstateBudgetEur(rawMsg) {
  for (const m of rawMsg.matchAll(RE_BUDGET_RE)) {
    const intPart = (m[1] || m[4] || "").replace(/[.,]/g, "");
    const decPart = (m[2] || m[5] || "").replace(",", ".");
    const suffix = (m[3] || m[6] || "").toLowerCase();
    const mult = suffix === "k" ? 1000 : suffix === "m" ? 1_000_000 : 1;
    const num = Number(`${intPart}${decPart}`) * mult;
    if (Number.isFinite(num) && num >= 150 && num <= 25_000_000) {
      return Math.round(num);
    }
  }
  return null;
}

export function evaluateRealEstateQualifier(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const rawOp = String(src.operation ?? src.op ?? "auto").trim().toLowerCase();
  const opInput = rawOp === "buy" || rawOp === "rent" ? rawOp : "auto";
  const rawMsg = String(src.message ?? src.text ?? "").replaceAll("\u0000", "").replace(ZERO_WIDTH_RE, "").trim();
  const norm = foldAscii(rawMsg);
  const detectedLang = detectVerticalLang(rawMsg, norm);

  const rawIncome = toNumberOrNaN(src.monthlyIncome ?? src.monthly_income_eur);
  const monthlyIncomeEur = Number.isFinite(rawIncome) && rawIncome > 0 && rawIncome <= MAX_SAFE_AMOUNT
    ? Number(rawIncome.toFixed(2))
    : null;

  const isSpam = (norm.match(/https?:\/\//g) || []).length >= 3 || SPAM_RE.test(norm);
  if (isSpam) {
    return {
      status: "SPAM_BLOCKED",
      operation: opInput,
      detected_lang: detectedLang,
      budget_eur: null,
      monthly_income_eur: monthlyIncomeEur,
      rent_to_income_pct: null,
      solvency_passed: false,
      readiness_score: 0,
      financing_preapproved: false,
      gdpr_optout: false,
      reply_text: null,
      next_action: "DROP_SPAM",
    };
  }

  const isOptOut = OPTOUT_RE.test(norm) || GDPR_OPTOUT_RE.test(norm);
  if (isOptOut) {
    return {
      status: "OPTOUT_RGPD",
      operation: opInput,
      detected_lang: detectedLang,
      budget_eur: null,
      monthly_income_eur: monthlyIncomeEur,
      rent_to_income_pct: null,
      solvency_passed: false,
      readiness_score: 0,
      financing_preapproved: false,
      gdpr_optout: true,
      reply_text: null,
      next_action: "SUPPRESS_CONTACT",
    };
  }

  let operation = opInput;
  if (operation === "auto") {
    if (RE_RENT_RE.test(norm)) operation = "rent";
    else if (RE_BUY_RE.test(norm)) operation = "buy";
    else {
      const parsed = parseRealEstateBudgetEur(rawMsg);
      operation = parsed !== null && parsed < 10_000 ? "rent" : "buy";
    }
  }

  const budgetEur = parseRealEstateBudgetEur(rawMsg);
  const financingPreapproved = RE_PREAPPROVED_RE.test(norm);
  const stableWork = RE_STABLE_WORK_RE.test(norm);

  if (
    budgetEur === null
    || (operation === "rent" && monthlyIncomeEur === null)
    || (operation === "buy" && !financingPreapproved && monthlyIncomeEur === null)
  ) {
    return {
      status: "NEEDS_INFO",
      operation,
      detected_lang: detectedLang,
      budget_eur: budgetEur,
      monthly_income_eur: monthlyIncomeEur,
      rent_to_income_pct: null,
      solvency_passed: false,
      readiness_score: 25,
      financing_preapproved: financingPreapproved,
      gdpr_optout: false,
      reply_text: detectedLang === "es"
        ? "Para agendar visita necesitamos confirmar presupuesto objetivo e ingresos netos mensuales."
        : "To schedule a viewing, please confirm your target budget and net monthly income.",
      next_action: "REQUEST_BUDGET_AND_INCOME",
    };
  }

  if (operation === "rent") {
    const rentToIncomePct = Number(((budgetEur / monthlyIncomeEur) * 100).toFixed(1));
    const solvencyPassed = rentToIncomePct <= 35.0;
    const baseScore = solvencyPassed
      ? Math.round(Math.min(100, 65 + (35 - rentToIncomePct) * 1.2 + (stableWork ? 15 : 0)))
      : Math.round(Math.max(10, 45 - (rentToIncomePct - 35) * 0.8 + (stableWork ? 10 : 0)));

    if (solvencyPassed) {
      return {
        status: "QUALIFIED_VISIT",
        operation,
        detected_lang: detectedLang,
        budget_eur: budgetEur,
        monthly_income_eur: monthlyIncomeEur,
        rent_to_income_pct: rentToIncomePct,
        solvency_passed: true,
        readiness_score: baseScore,
        financing_preapproved: false,
        gdpr_optout: false,
        reply_text: detectedLang === "es"
          ? `Solvencia aprobada (ratio ${rentToIncomePct}% <= 35%). Pasamos tu ficha al agente para agendar visita.`
          : `Solvency passed (${rentToIncomePct}% ratio <= 35%). Routing your profile to schedule a viewing.`,
        next_action: "SCHEDULE_VIEWING",
      };
    }

    return {
      status: "UNQUALIFIED_RATIO",
      operation,
      detected_lang: detectedLang,
      budget_eur: budgetEur,
      monthly_income_eur: monthlyIncomeEur,
      rent_to_income_pct: rentToIncomePct,
      solvency_passed: false,
      readiness_score: baseScore,
      financing_preapproved: false,
      gdpr_optout: false,
      reply_text: detectedLang === "es"
        ? `La renta supera el umbral de solvencia del 35% (${rentToIncomePct}% sobre ingresos). Podemos ofrecerte viviendas hasta ${Math.floor(monthlyIncomeEur * 0.35)} EUR/mes o valorar avalista.`
        : `Rent exceeds the 35% solvency threshold (${rentToIncomePct}% of net income). We can suggest homes up to €${Math.floor(monthlyIncomeEur * 0.35)}/mo or review a guarantor.`,
      next_action: "OFFER_ALTERNATIVES_OR_GUARANTOR",
    };
  }

  // Buy operation
  let solvencyPassed = financingPreapproved;
  if (!solvencyPassed && monthlyIncomeEur !== null) {
    const estMonthlyMortgage = budgetEur * 0.8 * 0.0045;
    solvencyPassed = estMonthlyMortgage / monthlyIncomeEur <= 0.40;
  }

  let readinessScore = 40;
  if (financingPreapproved) readinessScore += 35;
  if (stableWork) readinessScore += 10;
  if (monthlyIncomeEur !== null && solvencyPassed) readinessScore += 17;
  readinessScore = Math.min(100, readinessScore);

  if (solvencyPassed) {
    return {
      status: "QUALIFIED_VISIT",
      operation,
      detected_lang: detectedLang,
      budget_eur: budgetEur,
      monthly_income_eur: monthlyIncomeEur,
      rent_to_income_pct: null,
      solvency_passed: true,
      readiness_score: readinessScore,
      financing_preapproved: financingPreapproved,
      gdpr_optout: false,
      reply_text: detectedLang === "es"
        ? `Comprador cualificado (${budgetEur.toLocaleString("es-ES")} EUR${financingPreapproved ? ", financiación verificada" : ""}). Proponemos horarios de visita esta semana.`
        : `Qualified buyer (€${budgetEur.toLocaleString("en-US")}${financingPreapproved ? ", pre-approved financing" : ""}). Sharing viewing slots this week.`,
      next_action: "SCHEDULE_VIEWING",
    };
  }

  return {
    status: "UNQUALIFIED_RATIO",
    operation,
    detected_lang: detectedLang,
    budget_eur: budgetEur,
    monthly_income_eur: monthlyIncomeEur,
    rent_to_income_pct: null,
    solvency_passed: false,
    readiness_score: readinessScore,
    financing_preapproved: financingPreapproved,
    gdpr_optout: false,
    reply_text: detectedLang === "es"
      ? `Con los ingresos indicados y sin hipoteca preaprobada, el presupuesto de ${budgetEur.toLocaleString("es-ES")} EUR supera el ratio prudencial. Recomendamos preestudio hipotecario o ajustar rango.`
      : `Without mortgage pre-approval, a €${budgetEur.toLocaleString("en-US")} target exceeds prudential income ratios. We recommend a financing check or adjusted range.`,
    next_action: "MORTGAGE_PRECHECK_OR_ALTERNATIVES",
  };
}

export const USD_TO_EUR = 0.90;

export function normalizeCurrency(currency) {
  return String(currency || "").toUpperCase() === "EUR" ? "EUR" : "USD";
}

export function convertUsdToCurrency(usd, currency = "USD") {
  const n = Number(usd);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return normalizeCurrency(currency) === "EUR" ? Math.round(n * USD_TO_EUR) : Math.round(n);
}

/** Fixed-price milestone estimator for B2B clients. */
export function estimateFixedPriceScope(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const { track, complexity, lang = "en", currency = "USD" } = src;
  const includeDocker = toBool(src.includeDocker);
  const includeCi = toBool(src.includeCi);
  const activeCurrency = normalizeCurrency(currency);
  const baseMap = {
    sieve: { label: "Web Scraping & Price Intelligence Sieve", labelEs: "Scraping Web e Inteligencia de Precios", usd: 450, days: 3 },
    bot: { label: "24/7 Omnichannel Lead Qualification Bot", labelEs: "Bot Omnicanal 24/7 de Cualificación de Leads", usd: 550, days: 4 },
    video: { label: "Automated 9:16 FFmpeg & ASS Video Pipeline", labelEs: "Pipeline Automatizado 9:16 FFmpeg y Subtítulos .ASS", usd: 600, days: 4 },
    rag: { label: "Zero-Hallucination B2B RAG & Citation Engine", labelEs: "Motor RAG B2B Sin Alucinaciones con Citas", usd: 500, days: 4 },
    api: { label: "Production FastAPI + Auth + Rate-Limit Gateway", labelEs: "Gateway FastAPI en Producción + Auth + Rate-Limit", usd: 700, days: 5 },
    invoice: { label: "B2B 3-Way Invoice Reconciliation & Hash Ledger", labelEs: "Conciliación de Facturas 3-Vías y Ledger Hash", usd: 750, days: 5 },
    maintenance_rag: { label: "Telegram Maintenance Log & Manual FTS5 RAG Bot", labelEs: "Bot Telegram de Mantenimiento y RAG de Manuales FTS5", usd: 600, days: 4 },
    rag_eval: { label: "RAG Hallucination Gate & Golden-Set QA Harness", labelEs: "Gate Anti-Alucinación RAG y Suite Golden-Set QA", usd: 550, days: 4 },
  };
  const multMap = { mvp: 1.0, production: 1.45, enterprise: 2.0 };
  const base = Object.hasOwn(baseMap, track) ? baseMap[track] : baseMap.api;
  const mult = Object.hasOwn(multMap, complexity) ? multMap[complexity] : 1.0;

  const baseUsd = Math.round((base.usd * mult) / 50) * 50;
  const dockerUsd = includeDocker ? 150 : 0;
  const ciUsd = includeCi ? 100 : 0;
  const totalUsd = baseUsd + dockerUsd + ciUsd;
  let days = Math.ceil(base.days * (complexity === "enterprise" ? 1.5 : complexity === "production" ? 1.25 : 1.0));
  if (includeDocker) {
    days += 1;
  }

  const m1 = Math.round((totalUsd * 0.4) / 10) * 10;
  const m2 = totalUsd - m1;

  const dockerAddon = convertUsdToCurrency(150, activeCurrency);
  const ciAddon = convertUsdToCurrency(100, activeCurrency);
  const baseAmount = convertUsdToCurrency(baseUsd, activeCurrency);
  const total = activeCurrency === "EUR"
    ? baseAmount + (includeDocker ? dockerAddon : 0) + (includeCi ? ciAddon : 0)
    : totalUsd;
  const m1Amount = activeCurrency === "EUR" ? Math.round((total * 0.4) / 5) * 5 : m1;
  const m2Amount = total - m1Amount;

  const isEs = lang === "es";
  return {
    trackLabel: isEs ? base.labelEs : base.label,
    currency: activeCurrency,
    totalUsd,
    total,
    dockerAddon,
    ciAddon,
    days,
    milestones: [
      { name: isEs ? "Hito 1 — Motor Core + Esquema y Tests Unitarios" : "Milestone 1 — Core Engine + Schema & Unit Tests", usd: m1, amount: m1Amount },
      { name: isEs ? "Hito 2 — Integración, Documentación y Verificación Final" : "Milestone 2 — Integration, Docs & Final Verification", usd: m2, amount: m2Amount },
    ],
  };
}

const VALID_TRACKS = new Set(["api", "sieve", "bot", "rag", "invoice", "video", "maintenance_rag", "rag_eval"]);
const VALID_TIERS = new Set(["mvp", "production", "enterprise"]);

/** Parse and validate Estimator -> SOW URL query parameters with safe defaults matching index.html. */
export function parseSowQueryParams(search = "") {
  const params = new URLSearchParams(search);
  const rawTrack = params.get("track");
  const rawLang = params.get("lang");
  const rawTier = params.get("tier");
  const parseBool = (key, fallback) => {
    if (!params.has(key)) return fallback;
    const v = String(params.get(key)).trim().toLowerCase();
    return v === "1" || v === "true";
  };
  return {
    track: VALID_TRACKS.has(rawTrack) ? rawTrack : "api",
    lang: rawLang === "es" || rawLang === "en" ? rawLang : null,
    tier: VALID_TIERS.has(rawTier) ? rawTier : "production",
    includeDocker: parseBool("docker", true),
    includeCi: parseBool("ci", true),
    currency: normalizeCurrency(params.get("currency")),
  };
}
