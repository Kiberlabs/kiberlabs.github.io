/**
 * KiberLabs Web App Controller: bilingual EN/ES i18n, tab navigation,
 * 7 live deterministic simulators, and fixed-price brief exporter.
 */

import {
  convertUsdToCurrency,
  estimateFixedPriceScope,
  evaluateDentalClinicTriage,
  evaluateInvoice3Way,
  evaluateLegalClauseAudit,
  evaluateMaintenanceRag,
  evaluateMarginSieve,
  evaluateRagHallucinationGate,
  evaluateRealEstateQualifier,
  normalizeCurrency,
  runGroundedRagQuery,
  stepLeadBotSession,
} from "./engines.js";

const I18N = {
  en: {
    nav_sandbox: "Live Sandbox",
    nav_portfolio: "Engines",
    nav_benchmarks: "Benchmarks",
    nav_trust: "Trust Center",
    nav_sow: "SOW PDF",
    nav_estimator: "Scope Estimator",
    hero_pill: "Fixed-Price Python & AI Engineering · CI Verified",
    hero_title: 'Production <span class="gradient-text">Python &amp; AI Automation</span> Systems Built in Days, Not Months.',
    hero_lead: "We engineer deterministic scraping & margin sieves, 24/7 omnichannel bots, grounded legal/compliance RAG pipelines, and containerized FastAPI gateways—backed by SQLite WAL, Pydantic v2, and automated pytest CI.",
    cta_sandbox: "Try Live Interactive Sandbox",
    cta_benchmarks: "View Live Benchmarks & Red-Team",
    cta_sow: "Generate SOW PDF",
    cta_trust: "Trust & ADRs",
    cta_estimator: "Estimate Fixed-Price Scope",
    m_ci: "GitHub Actions Passing (Py 3.11 & 3.12)",
    m_tests: "Automated pytest & Security Guards",
    m_tokens: "Deterministic Local Filtering Core",
    m_turnaround: "Fixed-Price Milestone Turnaround",
    sb_title: "Live Interactive Engineering Sandbox",
    sb_desc: "Test real deterministic KiberLabs rules directly in your browser—zero signup, zero API keys, instant JSON output.",
    tab_sieve: "1. Margin Sieve Engine",
    tab_rag: "2. Grounded RAG Verifier",
    tab_bot: "3. 24/7 Lead Bot Simulator",
    tab_invoice: "4. Invoice 3-Way & IBAN Auditor",
    tab_maintenance: "5. Maintenance RAG Bot",
    tab_gate: "6. RAG Hallucination Gate",
    tab_legal: "7. Legal & Tax Clause Audit Gate",
    tab_dental: "8. Dental Clinic 24/7 Triage",
    tab_realestate: "9. Real Estate Qualifier",
    lbl_dental_channel: "Intake Channel",
    opt_channel_wa: "WhatsApp Business",
    opt_channel_web: "Web Chat",
    lbl_dental_hours: "Clinic Schedule Window",
    opt_hours_after: "After Hours (20:00–09:00)",
    opt_hours_open: "Clinic Open Hours",
    lbl_dental_msg: "Patient Message (ES / EN)",
    btn_dental_run: "Run Clinic Triage & RGPD Gate",
    lbl_re_op: "Operation Type",
    opt_re_auto: "Auto-Detect (Buy / Rent)",
    opt_re_buy: "Purchase (Compra)",
    opt_re_rent: "Rental (Alquiler)",
    lbl_re_income: "Household Net Income (EUR/mo)",
    lbl_re_msg: "Lead Inquiry Message (ES / EN)",
    btn_re_run: "Run Solvency & Buyer Qualifier",
    lbl_legal_ref: "Indexed Clause Citation ID",
    lbl_legal_date: "Audit Reference Date",
    lbl_legal_locale: "Numeric Locale Mode",
    opt_locale_auto: "Auto-Detect (Context Hint)",
    opt_locale_eu: "EU (1.250,00)",
    opt_locale_us: "US / UK (1,250.00)",
    lbl_legal_src: "Verified Lease / Tax Source Clause",
    lbl_legal_clause: "Generated Legal / Tax Clause to Audit",
    btn_legal_run: "Run Legal & Tax Audit Gate",
    lbl_gate_ref: "Indexed Source Citation ID",
    lbl_gate_src: "Indexed Ground-Truth Source Chunk",
    lbl_gate_ans: "LLM Draft Answer to Gate",
    btn_gate_run: "Run Hallucination Gate",
    lbl_maint_uid: "Telegram update_id (64-bit Dedup)",
    lbl_maint_text: "Telegram Field Log (EN / ES)",
    btn_maint_run: "Process Update & Ground",
    lbl_po: "Purchase Order Total (EUR)",
    lbl_grn: "Goods Receipt (GRN) Total (EUR)",
    lbl_inv_total: "Billed Invoice Total (EUR)",
    lbl_iban: "Beneficiary IBAN (MOD-97)",
    lbl_vendor: "Approved Vendor Master",
    lbl_dup: "Duplicate Invoice Detected",
    lbl_supplier: "Supplier Cost (EUR)",
    lbl_resale: "Target Resale (EUR)",
    lbl_ship: "Shipping Cost (EUR)",
    lbl_fee: "Marketplace Fee (%)",
    lbl_days: "Delivery SLA (Days)",
    lbl_rating: "Supplier Rating (0–5)",
    lbl_stock: "In Stock",
    lbl_eu: "EU Warehouse Dispatch",
    lbl_rag_q: "Ask a regulatory / policy question (EN or ES)",
    btn_rag: "Verify Citations",
    btn_send: "Send",
    btn_reset: "Reset",
    pf_title: "9 Open-Source Production Reference Engines",
    pf_desc: "Every repository runs live GitHub Actions CI across Python 3.11 & 3.12 with deterministic pytest coverage.",
    r1_desc: "Zero-token 3-stage supplier catalog filter, net-margin calculator, SSRF URL guard, and SQLite WAL price-drop alerts.",
    r2_desc: "Bilingual ES/EN zero-token NLU, adaptive lead qualification state machine, spam blocking, and atomic webhook idempotency.",
    r3_desc: "9:16 mobile safe-zone validator, frame-accurate .ASS subtitle generator, EBU R128 loudnorm FFmpeg builder, and QA ledger.",
    r4_desc: "Article-aware legal/policy chunking with SHA-256 hashes, SQLite FTS5 BM25 bilingual search, and zero-hallucination abstention.",
    r5_desc: "Production REST gateway unifying Sieve, Lead Webhooks, and RAG behind HMAC X-API-Key auth, sliding-window rate limits, and Docker.",
    r6_desc: "Multi-format invoice parser (JSON, UBL/Facturae XML, OCR), 3-way PO/GRN match with 0-100 risk score, IBAN MOD-97, and a SHA-256 hash-chained tamper-evident ledger.",
    r7_desc: "Zero-dependency benchmark harness measuring nanosecond p50/p95/p99 latency, 50-thread & 16-thread SQLite WAL concurrency, and 155 Red-Team security payloads across 6 threat classes.",
    r8_desc: "Industrial Telegram intake with atomic 64-bit update_id WAL dedup, bilingual EN/ES fault & equipment extraction, FTS5 manuals, and [manual_id#section] citations.",
    r9_desc: "Zero-dependency Python 3.11+ RAG verifier enforcing inline [doc_id#section] citations, locale-aware numbers (1,125 vs 1.125), polarity checks, and PASS/ABSTAIN/BLOCK scorecards.",
    est_title: "Fixed-Price Milestone Scope Estimator",
    est_desc: "Configure your target deliverable to preview transparent fixed-price milestones and copy a ready-to-send brief.",
    lbl_track: "Automation Track",
    lbl_tier: "Delivery Tier",
    lbl_curr: "Currency",
    lbl_docker: "Multi-Stage Docker Container",
    lbl_ci: "GitHub Actions CI Matrix",
    btn_copy_brief: "Copy Scope Brief for Upwork / LinkedIn",
    btn_open_sow: "Open Pre-Filled SOW PDF →",
    copied_ok: "Brief Copied to Clipboard!",
    skip_link: "Skip to main content",
    bot_placeholder: "Type a WhatsApp / Telegram message...",
    bot_input_aria: "Lead bot message input",
    opt_track_sieve: "Web Scraping & Price Intelligence Sieve",
    opt_track_bot: "24/7 Omnichannel Lead Qualification Bot",
    opt_track_video: "Automated 9:16 FFmpeg & ASS Video Pipeline",
    opt_track_rag: "Zero-Hallucination B2B RAG & Citation Engine",
    opt_track_api: "Production FastAPI + Auth + Docker Gateway",
    opt_track_invoice: "B2B 3-Way Invoice Reconciliation & Hash Ledger",
    opt_track_maintenance: "Telegram Maintenance & Manual FTS5 RAG Bot",
    opt_track_rag_eval: "RAG Hallucination Gate & Golden-Set QA Harness",
    opt_tier_mvp: "Fast MVP CLI / Core Module (2–5 days)",
    opt_tier_prod: "Production Ready + DB + Webhooks",
    opt_tier_ent: "Multi-Source / Custom Integrations",
    bot_silent_spam: "<silent: spam blocked>",
    bot_silent_optout: "<silent: GDPR opt-out>",
    copy_brief_prompt: "Copy scope brief:",
  },
  es: {
    nav_sandbox: "Demo Interactiva",
    nav_portfolio: "Motores",
    nav_benchmarks: "Benchmarks",
    nav_trust: "Centro de Confianza",
    nav_sow: "SOW PDF",
    nav_estimator: "Calculadora de Alcance",
    hero_pill: "Ingeniería Python e IA a Precio Cerrado · CI Verificado",
    hero_title: 'Sistemas de <span class="gradient-text">Automatización Python e IA</span> en Producción en Días, No Meses.',
    hero_lead: "Construimos motores deterministas de scraping y márgenes, bots omnicanal 24/7, pipelines RAG jurídicos sin alucinaciones y gateways FastAPI en Docker—con SQLite WAL, Pydantic v2 y CI automatizado.",
    cta_sandbox: "Probar Demo Interactiva",
    cta_benchmarks: "Ver Benchmarks y Red-Team",
    cta_sow: "Generar SOW en PDF",
    cta_trust: "Confianza y ADRs",
    cta_estimator: "Calcular Presupuesto Cerrado",
    m_ci: "GitHub Actions en Verde (Py 3.11 y 3.12)",
    m_tests: "Tests pytest y Guardias de Seguridad",
    m_tokens: "Núcleo Determinista de Filtrado Local",
    m_turnaround: "Entrega por Hitos a Precio Cerrado",
    sb_title: "Sandbox Técnico Interactivo en Vivo",
    sb_desc: "Prueba la lógica determinista real de KiberLabs en tu navegador—sin registro, sin API keys y con salida JSON al instante.",
    tab_sieve: "1. Motor de Márgenes",
    tab_rag: "2. Verificador RAG",
    tab_bot: "3. Simulador Bot 24/7",
    tab_invoice: "4. Auditoría Facturas 3-Vías e IBAN",
    tab_maintenance: "5. Bot Mantenimiento RAG",
    tab_gate: "6. Gate Anti-Alucinación RAG",
    tab_legal: "7. Auditoría Cláusulas Legales y Fiscales",
    tab_dental: "8. Triaje Dental 24/7 WhatsApp",
    tab_realestate: "9. Cualificador Inmobiliario",
    lbl_dental_channel: "Canal de Entrada",
    opt_channel_wa: "WhatsApp Business",
    opt_channel_web: "Chat Web",
    lbl_dental_hours: "Horario de Clínica",
    opt_hours_after: "Fuera de Horario (20:00–09:00)",
    opt_hours_open: "Horario de Apertura",
    lbl_dental_msg: "Mensaje del Paciente (ES / EN)",
    btn_dental_run: "Ejecutar Triaje Clínico y RGPD",
    lbl_re_op: "Tipo de Operación",
    opt_re_auto: "Autodetectar (Compra / Alquiler)",
    opt_re_buy: "Compra",
    opt_re_rent: "Alquiler",
    lbl_re_income: "Ingresos Netos del Hogar (EUR/mes)",
    lbl_re_msg: "Mensaje del Interesado (ES / EN)",
    btn_re_run: "Evaluar Solvencia y Visita",
    lbl_legal_ref: "ID de Cita de Cláusula Indexada",
    lbl_legal_date: "Fecha de Referencia de Auditoría",
    lbl_legal_locale: "Modo de Locale Numérico",
    opt_locale_auto: "Autodetectar (Pista de Contexto)",
    opt_locale_eu: "UE (1.250,00)",
    opt_locale_us: "EE. UU. / UK (1,250.00)",
    lbl_legal_src: "Cláusula Fuente Verificada (Contrato / Fiscal)",
    lbl_legal_clause: "Cláusula Legal / Fiscal Generada a Auditar",
    btn_legal_run: "Ejecutar Gate Legal y Fiscal",
    lbl_gate_ref: "ID de Cita Indexada en Fuente",
    lbl_gate_src: "Fragmento Fuente Verificado (Ground Truth)",
    lbl_gate_ans: "Respuesta Borrador del LLM a Validar",
    btn_gate_run: "Ejecutar Gate Anti-Alucinación",
    lbl_maint_uid: "Telegram update_id (Dedup 64-bit)",
    lbl_maint_text: "Parte de Campo Telegram (ES / EN)",
    btn_maint_run: "Procesar Parte y Citar",
    lbl_po: "Total Pedido Compra / PO (EUR)",
    lbl_grn: "Total Albarán / GRN (EUR)",
    lbl_inv_total: "Total Factura Emitida (EUR)",
    lbl_iban: "IBAN Beneficiario (MOD-97)",
    lbl_vendor: "Proveedor Aprobado",
    lbl_dup: "Factura Duplicada Detectada",
    lbl_supplier: "Coste Proveedor (EUR)",
    lbl_resale: "Precio Venta Objetivo (EUR)",
    lbl_ship: "Envío (EUR)",
    lbl_fee: "Comisión Marketplace (%)",
    lbl_days: "Entrega SLA (Días)",
    lbl_rating: "Valoración Proveedor (0–5)",
    lbl_stock: "En Stock",
    lbl_eu: "Envío desde UE",
    lbl_rag_q: "Haz una consulta normativa o de política (EN o ES)",
    btn_rag: "Verificar Citas",
    btn_send: "Enviar",
    btn_reset: "Reiniciar",
    pf_title: "9 Motores Open-Source de Referencia en Producción",
    pf_desc: "Cada repositorio ejecuta GitHub Actions CI real en Python 3.11 y 3.12 con cobertura automatizada en pytest.",
    r1_desc: "Filtro de catálogo en 3 etapas sin tokens, cálculo de margen neto, guarda anti-SSRF y alertas de bajada de precio en SQLite WAL.",
    r2_desc: "NLU bilingüe ES/EN sin tokens, máquina de estados de cualificación de leads, filtro anti-spam e idempotencia atómica de webhooks.",
    r3_desc: "Validador de safe-zones móviles 9:16, generador de subtítulos .ASS, normalización FFmpeg EBU R128 y registro de QA.",
    r4_desc: "Segmentación legal por Artículos con hashes SHA-256, búsqueda BM25 en SQLite FTS5 y abstención anti-alucinaciones.",
    r5_desc: "Gateway REST en producción unificando Sieve, Webhooks y RAG con auth HMAC X-API-Key, rate limiting y Docker multi-stage.",
    r6_desc: "Parser de facturas multiformato (JSON, XML UBL/Facturae, OCR), conciliación 3 vías PO/GRN con score de riesgo 0-100, IBAN MOD-97 y ledger inmutable con cadena de hashes SHA-256.",
    r7_desc: "Suite de benchmarks sin dependencias que mide latencia p50/p95/p99 en nanosegundos, concurrencia SQLite WAL a 50 y 16 hilos, y 155 payloads Red-Team en 6 categorías.",
    r8_desc: "Ingesta industrial por Telegram con dedup atómica update_id de 64 bits en WAL, extracción ES/EN de fallos y equipos, manuales FTS5 y citas [manual_id#section].",
    r9_desc: "Verificador RAG sin dependencias en Python 3.11+ que exige citas [doc_id#section], números sensibles al locale (1,125 vs 1.125), control de polaridad y scorecards PASS/ABSTAIN/BLOCK.",
    est_title: "Calculadora de Hitos a Precio Cerrado",
    est_desc: "Configura tu entregable para estimar hitos transparentes y copiar un resumen técnico listo para enviar.",
    lbl_track: "Línea de Automatización",
    lbl_tier: "Nivel de Entrega",
    lbl_curr: "Moneda",
    lbl_docker: "Contenedor Docker Multi-Stage",
    lbl_ci: "CI GitHub Actions 3.11/3.12",
    btn_copy_brief: "Copiar Brief para Upwork / LinkedIn",
    btn_open_sow: "Abrir SOW en PDF Pre-Rellenado →",
    copied_ok: "¡Brief copiado al portapapeles!",
    skip_link: "Saltar al contenido principal",
    bot_placeholder: "Escribe un mensaje de WhatsApp / Telegram...",
    bot_input_aria: "Entrada de mensaje para el bot de leads",
    opt_track_sieve: "Scraping Web e Inteligencia de Precios",
    opt_track_bot: "Bot Omnicanal 24/7 de Cualificación de Leads",
    opt_track_video: "Pipeline Automatizado 9:16 FFmpeg y Subtítulos .ASS",
    opt_track_rag: "Motor RAG B2B Sin Alucinaciones con Citas",
    opt_track_api: "Gateway FastAPI en Producción + Auth + Docker",
    opt_track_invoice: "Conciliación de Facturas 3-Vías y Ledger Hash",
    opt_track_maintenance: "Bot Telegram de Mantenimiento y RAG FTS5",
    opt_track_rag_eval: "Gate Anti-Alucinación RAG y Suite Golden-Set QA",
    opt_tier_mvp: "MVP Rápido CLI / Módulo Core (2–5 días)",
    opt_tier_prod: "Listo para Producción + DB + Webhooks",
    opt_tier_ent: "Multifuente / Integraciones a Medida",
    bot_silent_spam: "<silencio: spam bloqueado>",
    bot_silent_optout: "<silencio: baja RGPD / opt-out>",
    copy_brief_prompt: "Copia el brief de alcance:",
  },
};

function safeGetLang() {
  try {
    return localStorage.getItem("kl_lang") === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

function safeSetLang(lang) {
  try {
    localStorage.setItem("kl_lang", lang);
  } catch {
    /* ignore storage restrictions */
  }
}

let currentLang = safeGetLang();
let isBooted = false;
let botSession = { lang: currentLang, state: "new", service_need: null, estimated_budget_eur: null };
let lastBotIntent = "init";
let seenMaintUpdateIds = new Set();
let lastMaintResult = null;
let lastGateResult = null;
let lastLegalResult = null;
let lastDentalResult = null;
let lastRealEstateResult = null;

function applyLang(lang) {
  currentLang = lang;
  safeSetLang(lang);
  document.documentElement.lang = lang;
  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (!dict[key]) return;
    if (key === "hero_title") el.innerHTML = dict[key];
    else el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key]) el.placeholder = dict[key];
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.dataset.i18nAriaLabel;
    if (dict[key]) el.setAttribute("aria-label", dict[key]);
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if (botSession && botSession.state === "new") {
    botSession.lang = lang;
  }
  updateSowLink();
  if (isBooted) {
    updateSieve();
    updateRag();
    renderBotState(lastBotIntent);
    updateInvoice();
    if (lastMaintResult) renderMaintenanceResult(lastMaintResult);
    if (lastGateResult) renderGateResult(lastGateResult);
    if (lastLegalResult) renderLegalAuditResult(lastLegalResult);
    if (lastDentalResult) renderDentalResult(lastDentalResult);
    if (lastRealEstateResult) renderRealEstateResult(lastRealEstateResult);
    updateEstimator();
  }
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});

/* Tabs (ARIA + Keyboard Navigation) */
const tabButtons = [...document.querySelectorAll(".tab-btn")];
const tabPanels = [...document.querySelectorAll(".tab-panel")];

function activateTab(btn, moveFocus = false) {
  const targetId = btn.dataset.tab;
  tabButtons.forEach((b) => {
    const active = b === btn;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
    b.tabIndex = active ? 0 : -1;
  });
  tabPanels.forEach((p) => {
    const active = p.id === targetId;
    p.classList.toggle("active", active);
    p.hidden = !active;
  });
  if (moveFocus) btn.focus();
}

tabButtons.forEach((btn, idx) => {
  btn.addEventListener("click", () => activateTab(btn, false));
  btn.addEventListener("keydown", (e) => {
    let nextIdx = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabButtons.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabButtons.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      activateTab(tabButtons[nextIdx], true);
    }
  });
});

/* 1. Margin Sieve */
function updateSieve() {
  const verdict = evaluateMarginSieve({
    supplierPrice: document.getElementById("s-supplier").value,
    resalePrice: document.getElementById("s-resale").value,
    shippingCost: document.getElementById("s-ship").value,
    marketplaceFeePct: document.getElementById("s-fee").value,
    returnReservePct: 4,
    deliveryDays: document.getElementById("s-days").value,
    rating: document.getElementById("s-rating").value,
    inStock: document.getElementById("s-stock").checked,
    euDispatch: document.getElementById("s-eu").checked,
  });
  const badge = document.getElementById("sieve-badge");
  const okWord = currentLang === "es" ? "APROBADO" : "APPROVED";
  const rejWord = currentLang === "es" ? "RECHAZADO" : "REJECTED";
  badge.textContent = verdict.approved ? `${okWord} · SCORE ${verdict.score}/100` : `${rejWord} · ${verdict.stage.toUpperCase()}`;
  badge.className = `status-badge ${verdict.approved ? "status-ok" : "status-bad"}`;
  document.getElementById("sieve-json").textContent = JSON.stringify(verdict, null, 2);
}
document.getElementById("sieve-form").addEventListener("input", updateSieve);

/* 2. Grounded RAG */
function updateRag() {
  const q = document.getElementById("rag-input").value;
  const res = runGroundedRagQuery(q);
  const badge = document.getElementById("rag-badge");
  if (res.status === "GROUNDED") {
    badge.textContent = currentLang === "es"
      ? `VERIFICADO · ${res.citations.length} CITA(S) VALIDADA(S)`
      : `GROUNDED · ${res.citations.length} VERIFIED CITATION(S)`;
  } else {
    badge.textContent = currentLang === "es"
      ? "EVIDENCIA_INSUFICIENTE · CERO ALUCINACIONES"
      : "INSUFFICIENT_EVIDENCE · ZERO HALLUCINATION";
  }
  badge.className = `status-badge ${res.status === "GROUNDED" ? "status-ok" : "status-warn"}`;
  document.getElementById("rag-json").textContent = JSON.stringify(res, null, 2);
}
document.getElementById("rag-run").addEventListener("click", updateRag);
document.getElementById("rag-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    updateRag();
  }
});
document.querySelectorAll(".rag-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("rag-input").value = btn.dataset.q;
    updateRag();
  });
});

/* 3. Lead Bot */
function renderBotState(lastIntent = "init") {
  lastBotIntent = lastIntent;
  const badge = document.getElementById("bot-badge");
  const statePrefix = currentLang === "es" ? "ESTADO" : "STATE";
  badge.textContent = `${statePrefix}: ${botSession.state.toUpperCase()}`;
  badge.className = `status-badge ${
    botSession.state === "handoff_ready"
      ? "status-ok"
      : botSession.state === "spam_blocked" || botSession.state === "silenced"
        ? "status-bad"
        : "status-warn"
  }`;
  document.getElementById("bot-json").textContent = JSON.stringify({ last_intent: lastIntent, session: botSession }, null, 2);
}

function appendBubble(role, text) {
  const log = document.getElementById("bot-log");
  const div = document.createElement("div");
  div.className = `bubble ${role}`;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function sendBotMessage(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  appendBubble("user", trimmed);
  const { session, intent, reply } = stepLeadBotSession(botSession, trimmed);
  botSession = session;
  const silentLabel = botSession.state === "silenced"
    ? I18N[currentLang].bot_silent_optout
    : I18N[currentLang].bot_silent_spam;
  appendBubble("bot", reply || silentLabel);
  renderBotState(intent);
}

document.getElementById("bot-send").addEventListener("click", () => {
  const inp = document.getElementById("bot-input");
  sendBotMessage(inp.value);
  inp.value = "";
});
document.getElementById("bot-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const inp = document.getElementById("bot-input");
    sendBotMessage(inp.value);
    inp.value = "";
  }
});
document.getElementById("bot-reset").addEventListener("click", () => {
  botSession = { lang: currentLang, state: "new", service_need: null, estimated_budget_eur: null };
  document.getElementById("bot-log").innerHTML = "";
  renderBotState("reset");
});
document.querySelectorAll(".bot-preset").forEach((btn) => {
  btn.addEventListener("click", () => sendBotMessage(btn.dataset.msg));
});

/* 4. Invoice 3-Way & IBAN MOD-97 Auditor */
function updateInvoice() {
  const res = evaluateInvoice3Way({
    poTotal: document.getElementById("inv-po").value,
    grnTotal: document.getElementById("inv-grn").value,
    invoiceTotal: document.getElementById("inv-total").value,
    iban: document.getElementById("inv-iban").value,
    approvedVendor: document.getElementById("inv-vendor").checked,
    duplicateInvoice: document.getElementById("inv-dup").checked,
  });
  const badge = document.getElementById("inv-badge");
  const verdictLabels = currentLang === "es"
    ? { PASS: "APROBADA", REVIEW: "REVISIÓN", BLOCKED: "BLOQUEADA" }
    : { PASS: "PASS", REVIEW: "REVIEW", BLOCKED: "BLOCKED" };
  const riskWord = currentLang === "es" ? "RIESGO" : "RISK";
  badge.textContent = `${verdictLabels[res.verdict] || res.verdict} · ${riskWord} ${res.risk_score}/100`;
  badge.className = `status-badge ${
    res.verdict === "PASS" ? "status-ok" : res.verdict === "REVIEW" ? "status-warn" : "status-bad"
  }`;
  document.getElementById("inv-json").textContent = JSON.stringify(res, null, 2);
}
document.getElementById("invoice-form").addEventListener("input", updateInvoice);
document.querySelectorAll(".inv-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("inv-po").value = btn.dataset.po;
    document.getElementById("inv-grn").value = btn.dataset.grn;
    document.getElementById("inv-total").value = btn.dataset.inv;
    document.getElementById("inv-iban").value = btn.dataset.iban;
    document.getElementById("inv-vendor").checked = btn.dataset.vendor === "1";
    document.getElementById("inv-dup").checked = btn.dataset.dup === "1";
    updateInvoice();
  });
});

/* 5. Industrial Telegram Maintenance & Manual FTS5 RAG */
function renderMaintenanceResult(res) {
  lastMaintResult = res;
  const badge = document.getElementById("maint-badge");
  if (res.deduplicated) {
    badge.textContent = currentLang === "es"
      ? `DUPLICADO BLOQUEADO · ID ${res.update_id}`
      : `DUPLICATE BLOCKED · ID ${res.update_id}`;
    badge.className = "status-badge status-warn";
  } else if (res.refused) {
    badge.textContent = currentLang === "es"
      ? "EVIDENCIA_INSUFICIENTE · ABSTENCIÓN"
      : "INSUFFICIENT_EVIDENCE · ABSTAINED";
    badge.className = "status-badge status-bad";
  } else {
    badge.textContent = currentLang === "es"
      ? `VERIFICADO · ${res.citations.length} CITA(S)`
      : `GROUNDED · ${res.citations.length} CITATION(S)`;
    badge.className = "status-badge status-ok";
  }
  document.getElementById("maint-json").textContent = JSON.stringify(res, null, 2);
}

function runMaintenanceSim() {
  const uidVal = document.getElementById("maint-uid").value;
  const textVal = document.getElementById("maint-text").value;
  const res = evaluateMaintenanceRag({
    updateId: uidVal === "" ? NaN : Number(uidVal),
    text: textVal,
    seenUpdateIds: seenMaintUpdateIds,
  });
  renderMaintenanceResult(res);
}

document.getElementById("maint-run").addEventListener("click", runMaintenanceSim);
document.getElementById("maint-text").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runMaintenanceSim();
  }
});
document.getElementById("maint-reset").addEventListener("click", () => {
  seenMaintUpdateIds = new Set();
  document.getElementById("maint-uid").value = "1001";
  document.getElementById("maint-text").value = "CNC-402 fault E-404 spindle overheat urgent";
  runMaintenanceSim();
});
document.querySelectorAll(".maint-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("maint-uid").value = btn.dataset.uid;
    document.getElementById("maint-text").value = btn.dataset.text;
    runMaintenanceSim();
  });
});

/* 6. Deterministic RAG Hallucination & Locale Gate */
function renderGateResult(res) {
  lastGateResult = res;
  const badge = document.getElementById("gate-badge");
  if (res.verdict === "PASS") {
    badge.textContent = currentLang === "es"
      ? `PASS · FIDELIDAD ${res.faithfulness_score.toFixed(2)}`
      : `PASS · FAITHFULNESS ${res.faithfulness_score.toFixed(2)}`;
    badge.className = "status-badge status-ok";
  } else if (res.verdict === "ABSTAIN") {
    badge.textContent = currentLang === "es"
      ? "ABSTENCIÓN LIMPIA · SIN ALUCINACIÓN"
      : "CLEAN ABSTAIN · ZERO HALLUCINATION";
    badge.className = "status-badge status-warn";
  } else {
    badge.textContent = currentLang === "es"
      ? `ALUCINACIÓN BLOQUEADA · ${res.violations.length} FALLO(S)`
      : `HALLUCINATION BLOCKED · ${res.violations.length} VIOLATION(S)`;
    badge.className = "status-badge status-bad";
  }
  document.getElementById("gate-json").textContent = JSON.stringify(res, null, 2);
}

function runGateSim() {
  const res = evaluateRagHallucinationGate({
    citationRef: document.getElementById("gate-ref").value,
    sourceText: document.getElementById("gate-src").value,
    answer: document.getElementById("gate-ans").value,
  });
  renderGateResult(res);
}

document.getElementById("gate-run").addEventListener("click", runGateSim);
document.getElementById("gate-form").addEventListener("input", runGateSim);
document.querySelectorAll(".gate-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("gate-ref").value = btn.dataset.ref;
    document.getElementById("gate-src").value = btn.dataset.src;
    document.getElementById("gate-ans").value = btn.dataset.ans;
    runGateSim();
  });
});

/* 7. Legal & Tax Clause Audit Gate */
function renderLegalAuditResult(res) {
  lastLegalResult = res;
  const badge = document.getElementById("legal-badge");
  const verdictLabels = currentLang === "es"
    ? { PASS: "APROBADA", REVIEW: "REVISIÓN", BLOCKED: "BLOQUEADA" }
    : { PASS: "PASS", REVIEW: "REVIEW", BLOCKED: "BLOCKED" };
  const riskWord = currentLang === "es" ? "RIESGO" : "RISK";
  badge.textContent = `${verdictLabels[res.verdict] || res.verdict} · ${riskWord} ${res.risk_score}/100`;
  badge.className = `status-badge ${
    res.verdict === "PASS" ? "status-ok" : res.verdict === "REVIEW" ? "status-warn" : "status-bad"
  }`;
  document.getElementById("legal-json").textContent = JSON.stringify(res, null, 2);
}

function runLegalAuditSim() {
  const res = evaluateLegalClauseAudit({
    citationRef: document.getElementById("legal-ref").value,
    auditDate: document.getElementById("legal-date").value,
    localeMode: document.getElementById("legal-locale").value,
    sourceText: document.getElementById("legal-src").value,
    clauseText: document.getElementById("legal-clause").value,
  });
  renderLegalAuditResult(res);
}

document.getElementById("legal-run").addEventListener("click", runLegalAuditSim);
document.getElementById("legal-form").addEventListener("input", runLegalAuditSim);
document.getElementById("legal-form").addEventListener("change", runLegalAuditSim);
document.querySelectorAll(".legal-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("legal-ref").value = btn.dataset.ref;
    document.getElementById("legal-date").value = btn.dataset.date;
    document.getElementById("legal-locale").value = btn.dataset.locale;
    document.getElementById("legal-src").value = btn.dataset.src;
    document.getElementById("legal-clause").value = btn.dataset.clause;
    runLegalAuditSim();
  });
});

/* 8. Dental & Aesthetic Clinic 24/7 WhatsApp Triage */
function renderDentalResult(res) {
  lastDentalResult = res;
  const badge = document.getElementById("dental-badge");
  const isEs = currentLang === "es";
  const tierLabels = isEs
    ? {
        HIGH_TICKET: "ALTO VALOR",
        EMERGENCY: "URGENCIA",
        ROUTINE: "RUTINA",
        OPTOUT_RGPD: "BAJA RGPD",
        SPAM_BLOCKED: "SPAM BLOQUEADO",
        AWAITING_DETAILS: "PENDIENTE",
      }
    : {
        HIGH_TICKET: "HIGH_TICKET",
        EMERGENCY: "EMERGENCY",
        ROUTINE: "ROUTINE",
        OPTOUT_RGPD: "OPTOUT_RGPD",
        SPAM_BLOCKED: "SPAM_BLOCKED",
        AWAITING_DETAILS: "AWAITING_DETAILS",
      };
  const label = tierLabels[res.status] || res.status;
  const ticketText = res.estimated_ticket_eur ? ` · ~${res.estimated_ticket_eur}€` : "";
  badge.textContent = `${label}${ticketText}`;
  badge.className = `status-badge ${
    res.status === "HIGH_TICKET" || res.status === "ROUTINE"
      ? "status-ok"
      : res.status === "OPTOUT_RGPD" || res.status === "SPAM_BLOCKED"
        ? "status-bad"
        : "status-warn"
  }`;
  document.getElementById("dental-json").textContent = JSON.stringify(res, null, 2);
}

function runDentalSim() {
  const res = evaluateDentalClinicTriage({
    channel: document.getElementById("dental-channel").value,
    hours: document.getElementById("dental-hours").value,
    message: document.getElementById("dental-msg").value,
  });
  renderDentalResult(res);
}

document.getElementById("dental-run").addEventListener("click", runDentalSim);
document.getElementById("dental-form").addEventListener("input", runDentalSim);
document.getElementById("dental-form").addEventListener("change", runDentalSim);
document.querySelectorAll(".dental-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("dental-channel").value = btn.dataset.channel;
    document.getElementById("dental-hours").value = btn.dataset.hours;
    document.getElementById("dental-msg").value = btn.dataset.msg;
    runDentalSim();
  });
});

/* 9. Spanish Real Estate Buyer/Tenant Qualifier */
function renderRealEstateResult(res) {
  lastRealEstateResult = res;
  const badge = document.getElementById("re-badge");
  const isEs = currentLang === "es";
  const statusLabels = isEs
    ? {
        QUALIFIED_VISIT: "VISITA CUALIFICADA",
        UNQUALIFIED_RATIO: "RATIO EXCEDIDO",
        OPTOUT_RGPD: "BAJA RGPD",
        SPAM_BLOCKED: "SPAM BLOQUEADO",
        NEEDS_INFO: "FALTA INFO",
      }
    : {
        QUALIFIED_VISIT: "QUALIFIED_VISIT",
        UNQUALIFIED_RATIO: "UNQUALIFIED_RATIO",
        OPTOUT_RGPD: "OPTOUT_RGPD",
        SPAM_BLOCKED: "SPAM_BLOCKED",
        NEEDS_INFO: "NEEDS_INFO",
      };
  const label = statusLabels[res.status] || res.status;
  const ratioStr = res.rent_to_income_pct !== null ? ` · ${res.rent_to_income_pct}%` : "";
  badge.textContent = `${label}${ratioStr} · SCORE ${res.readiness_score}/100`;
  badge.className = `status-badge ${
    res.status === "QUALIFIED_VISIT"
      ? "status-ok"
      : res.status === "NEEDS_INFO"
        ? "status-warn"
        : "status-bad"
  }`;
  document.getElementById("re-json").textContent = JSON.stringify(res, null, 2);
}

function runRealEstateSim() {
  const res = evaluateRealEstateQualifier({
    operation: document.getElementById("re-op").value,
    monthlyIncome: document.getElementById("re-income").value,
    message: document.getElementById("re-msg").value,
  });
  renderRealEstateResult(res);
}

document.getElementById("re-run").addEventListener("click", runRealEstateSim);
document.getElementById("re-form").addEventListener("input", runRealEstateSim);
document.getElementById("re-form").addEventListener("change", runRealEstateSim);
document.querySelectorAll(".realestate-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("re-op").value = btn.dataset.op;
    document.getElementById("re-income").value = btn.dataset.income;
    document.getElementById("re-msg").value = btn.dataset.msg;
    runRealEstateSim();
  });
});

/* 8. Estimator */
let lastEstimate = null;
function formatEstMoney(amount, currency = "USD") {
  const curr = normalizeCurrency(currency);
  const formatted = Number(amount).toLocaleString("en-US", { maximumFractionDigits: 0 });
  return curr === "EUR" ? `${formatted}€` : `$${formatted}`;
}

function updateEstAddonLabels(lang = currentLang, currency = "USD") {
  const dict = I18N[lang] || I18N.en;
  const curr = normalizeCurrency(currency);
  const dockerAmt = convertUsdToCurrency(150, curr);
  const ciAmt = convertUsdToCurrency(100, curr);
  const dockerSpan = document.querySelector('#estimator [data-i18n="lbl_docker"]');
  const ciSpan = document.querySelector('#estimator [data-i18n="lbl_ci"]');
  if (dockerSpan) dockerSpan.textContent = `${dict.lbl_docker} (+${formatEstMoney(dockerAmt, curr)})`;
  if (ciSpan) ciSpan.textContent = `${dict.lbl_ci} (+${formatEstMoney(ciAmt, curr)})`;
}

function updateSowLink() {
  const link = document.getElementById("est-sow-link");
  const trackEl = document.getElementById("est-track");
  const tierEl = document.getElementById("est-tier");
  const dockerEl = document.getElementById("est-docker");
  const ciEl = document.getElementById("est-ci");
  const currEl = document.getElementById("est-currency");
  if (!link || !trackEl || !tierEl || !dockerEl || !ciEl) return;
  const params = new URLSearchParams({
    track: trackEl.value,
    lang: currentLang,
    tier: tierEl.value,
    docker: dockerEl.checked ? "1" : "0",
    ci: ciEl.checked ? "1" : "0",
    currency: normalizeCurrency(currEl?.value),
  });
  link.href = `sow.html?${params.toString()}`;
}

function updateEstimator() {
  const currency = normalizeCurrency(document.getElementById("est-currency")?.value);
  lastEstimate = estimateFixedPriceScope({
    track: document.getElementById("est-track").value,
    complexity: document.getElementById("est-tier").value,
    includeDocker: document.getElementById("est-docker").checked,
    includeCi: document.getElementById("est-ci").checked,
    lang: currentLang,
    currency,
  });
  updateEstAddonLabels(currentLang, lastEstimate.currency);
  document.getElementById("est-price").textContent = formatEstMoney(lastEstimate.total, lastEstimate.currency);
  document.getElementById("est-turnaround").textContent = currentLang === "es"
    ? `EST. ${lastEstimate.days} DÍAS · PRECIO CERRADO`
    : `EST. ${lastEstimate.days} DAYS · FIXED-PRICE`;
  const ul = document.getElementById("est-milestones");
  ul.innerHTML = "";
  for (const m of lastEstimate.milestones) {
    const li = document.createElement("li");
    const nameSpan = document.createElement("span");
    nameSpan.textContent = m.name;
    const amtStrong = document.createElement("strong");
    amtStrong.textContent = formatEstMoney(m.amount, lastEstimate.currency);
    li.append(nameSpan, amtStrong);
    ul.appendChild(li);
  }
  updateSowLink();
}
["est-track", "est-tier", "est-docker", "est-ci", "est-currency"].forEach((id) => {
  document.getElementById(id)?.addEventListener("change", updateEstimator);
});
document.getElementById("est-copy").addEventListener("click", async () => {
  if (!lastEstimate) return;
  const isEs = currentLang === "es";
  const fmtTotal = formatEstMoney(lastEstimate.total, lastEstimate.currency);
  const brief = [
    isEs ? "Estimación de Alcance a Precio Cerrado — KiberLabs" : "KiberLabs Fixed-Price Scope Estimate",
    `${isEs ? "Línea" : "Track"}: ${lastEstimate.trackLabel}`,
    `${isEs ? "Total Estimado" : "Estimated Total"}: ${fmtTotal} (${lastEstimate.days} ${isEs ? "días" : "days"})`,
    ...lastEstimate.milestones.map((m) => `- ${m.name}: ${formatEstMoney(m.amount, lastEstimate.currency)}`),
    `${isEs ? "Portafolio" : "Portfolio"}: https://kiberlabs.github.io`,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(brief);
    const btn = document.getElementById("est-copy");
    btn.textContent = I18N[currentLang].copied_ok;
    setTimeout(() => applyLang(currentLang), 1800);
  } catch {
    window.prompt(I18N[currentLang].copy_brief_prompt, brief);
  }
});

/* Boot */
applyLang(currentLang);
updateSieve();
updateRag();
renderBotState("init");
updateInvoice();
runMaintenanceSim();
runGateSim();
runLegalAuditSim();
runDentalSim();
runRealEstateSim();
updateEstimator();
isBooted = true;
