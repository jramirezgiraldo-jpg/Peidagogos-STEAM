const express = require("express");
const path = require("path");
const { validarHtml } = require("./validar-html");

const { rateLimit } = require("express-rate-limit");
const app = express();
const PORT = process.env.PORT || 10000;

// Clave de IA: solo en las variables de entorno de Render, nunca en el código.
const OPENROUTER_API_KEY = process.env.IA_KEY || process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY || "";
// Para pruebas con otro proveedor compatible (por ejemplo NVIDIA): IA_URL, IA_KEY e IA_MODELO.
const IA_URL = process.env.IA_URL || "https://openrouter.ai/api/v1/chat/completions";
const IA_MODELO = process.env.IA_MODELO || "";

// Supabase (registro de docentes y cupos diarios). La URL y la clave "anon/publishable"
// son públicas: también las usa el navegador.
// Proyecto "Peidagogos STEAM" en Supabase. La clave "publishable" es pública por diseño
// (Supabase indica que se puede compartir); la seguridad la dan las reglas de la base de datos.
const SUPABASE_URL = (process.env.SUPABASE_URL || "https://wouzvgymiuyqzvjrgcvo.supabase.co").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_2pZjm0qBXMB4L-7zGqSt-w_7qIivRaV";

// Solo estos modelos (los que ofrece la página). Evita que alguien pida uno caro.
const MODELOS_PERMITIDOS = [
  "deepseek/deepseek-chat",
  "google/gemini-2.0-flash-001",
  "openai/gpt-4o-mini",
  "meta-llama/llama-3.3-70b-instruct"
];
const MODELO_POR_DEFECTO = MODELOS_PERMITIDOS[0];
const TIEMPO_MAX_REINTENTO_MS = 40000; // no se reintenta si la primera respuesta ya tardó más

// Solo la propia página puede llamar al servidor desde un navegador.
const ORIGENES_PERMITIDOS = [
  "https://peidagogos.org",
  "https://www.peidagogos.org",
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/127\.0\.0\.1:\d+$/
];

app.disable("x-powered-by");
app.set("trust proxy", 1); // Render pone un proxy delante: sin esto todos compartirían la misma IP

// Límites por IP (gratis, en memoria). Holgados donde un salón comparte la IP del colegio.
const limite = (windowMs, max) => rateLimit({
  windowMs, limit: max, standardHeaders: "draft-7", legacyHeaders: false,
  message: { error: "Demasiadas peticiones. Espera un momento e inténtalo de nuevo." }
});
app.use("/a/", limite(60 * 1000, 600));
app.use("/api/mp/webhook", limite(60 * 1000, 300));
app.use("/api/generate", limite(10 * 60 * 1000, 30));
app.use("/api/suggest-keywords", limite(10 * 60 * 1000, 60));
app.use("/api/suscribirse", limite(15 * 60 * 1000, 10));
app.use("/api", limite(60 * 1000, 120));

// Cabeceras de seguridad. La CSP completa va en modo "solo informar" (Report-Only): la vista
// previa de las actividades es un iframe srcdoc que hereda la CSP de la página y una CSP estricta
// podría romper juegos generados por la IA. Se activa la parte segura (frame-ancestors, object-src).
// Se revisa la consola del navegador y, cuando no haya avisos, se pasa a Content-Security-Policy.
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
  });
  if (!req.path.startsWith("/a/")) {
    res.set("Content-Security-Policy", "frame-ancestors 'none'; object-src 'none'");
    res.set("Content-Security-Policy-Report-Only",
      `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' ${SUPABASE_URL}; frame-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'`);
  }
  next();
});
app.use(express.json({ limit: "200kb" }));

app.use("/api", (req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    const ok = ORIGENES_PERMITIDOS.some(o => (typeof o === "string" ? o === origin : o.test(origin)));
    if (!ok) return res.status(403).json({ error: "Origen no permitido." });
  }
  next();
});

// Archivos públicos de la página (no se exponen server.js, package.json, etc.).
const raiz = __dirname;
["assets", "css", "js"].forEach(dir => app.use(`/${dir}`, express.static(path.join(raiz, dir))));
app.get("/robots.txt", (req, res) => res.type("text/plain").send("User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /a/\nSitemap: https://peidagogos.org/sitemap.xml\n"));
app.get("/sitemap.xml", (req, res) => res.type("application/xml").send(
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ["", "privacidad", "terminos"].map(p => `  <url><loc>https://peidagogos.org/${p}</loc></url>`).join("\n") + "\n</urlset>\n"));
app.get("/privacidad", (req, res) => res.sendFile(path.join(raiz, "legal", "privacidad.html")));
app.get("/terminos", (req, res) => res.sendFile(path.join(raiz, "legal", "terminos.html")));
["manifest.json", "sw.js"].forEach(f => app.get(`/${f}`, (req, res) => res.sendFile(path.join(raiz, f))));

app.get("/api/config", (req, res) => {
  res.json({
    hasServerKey: Boolean(OPENROUTER_API_KEY.trim()),
    defaultModel: MODELO_POR_DEFECTO,
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY,
    limites: { generar: 2, sugerir: 6 }
  });
});

const MENSAJES_LIMITE = {
  limite_docente: limite => `Llegaste a tu límite de hoy (${limite}). Mañana tienes cupos nuevos.`,
  limite_total: () => "Hoy hay muchísimos docentes creando actividades y se agotó el cupo diario de la plataforma. Vuelve mañana, por favor.",
  sin_sesion: () => "Tu sesión terminó. Vuelve a entrar con tu cuenta."
};

// Llama a una función de cupo en Supabase con el token del docente.
function rpcCupo(fn, token, tipo) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ tipo })
  });
}
let avisoSinLectura = false;

// Interpreta la respuesta de cupo: devuelve el cupo si hay, o responde al navegador y devuelve null.
async function leerCupo(r, res, fn) {
  if (r.status === 401 || r.status === 403) {
    res.status(401).json({ error: MENSAJES_LIMITE.sin_sesion(), codigo: "sin_sesion" });
    return null;
  }
  if (!r.ok) {
    console.error(`${fn} falló:`, r.status, await r.text().catch(() => ""));
    res.status(503).json({ error: "No se pudo verificar tu cupo. Intenta de nuevo en un momento." });
    return null;
  }
  const cupo = await r.json();
  if (!cupo.ok) {
    const msg = (MENSAJES_LIMITE[cupo.motivo] || (() => "No se pudo usar la IA."))(cupo.limite);
    res.status(cupo.motivo === "sin_sesion" ? 401 : 429).json({ error: msg, codigo: cupo.motivo });
    return null;
  }
  return cupo;
}

// Exige una cuenta y comprueba que haya cupo SIN descontarlo. El descuento se hace con confirmarCupo
// cuando la IA ya respondió bien. Si Supabase aún no tiene cupo_disponible, se descuenta antes (modo anterior).
async function exigirCupo(req, res, tipo) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    res.status(503).json({ error: "El registro de docentes aún no está configurado en el servidor." });
    return null;
  }
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    res.status(401).json({ error: "Para crear actividades necesitas entrar con tu cuenta gratuita.", codigo: "sin_sesion" });
    return null;
  }
  let r;
  try {
    r = await rpcCupo("cupo_disponible", token, tipo);
    if (r.status === 404) {
      if (!avisoSinLectura) { avisoSinLectura = true; console.warn("Falta cupo_disponible en Supabase (supabase/cupo_lectura.sql): se descuenta el cupo antes de la IA."); }
      r = await rpcCupo("consumir_cupo", token, tipo);
      const cupo = await leerCupo(r, res, "consumir_cupo");
      return cupo ? { token, tipo, cupo, descontado: true } : null;
    }
  } catch (e) {
    res.status(503).json({ error: "No se pudo verificar tu cuenta. Intenta de nuevo en un momento." });
    return null;
  }
  const cupo = await leerCupo(r, res, "cupo_disponible");
  return cupo ? { token, tipo, cupo, descontado: false } : null;
}

// Descuenta el cupo (atómico) tras una respuesta buena de la IA. Si ya no hay (peticiones simultáneas),
// responde el límite y devuelve null para no entregar el resultado.
async function confirmarCupo(ctx, res) {
  if (ctx.descontado) return ctx.cupo;
  let r;
  try {
    r = await rpcCupo("consumir_cupo", ctx.token, ctx.tipo);
  } catch (e) {
    res.status(503).json({ error: "No se pudo verificar tu cupo. Intenta de nuevo en un momento." });
    return null;
  }
  return leerCupo(r, res, "consumir_cupo");
}

async function llamarIA({ model, temperature, messages, max_tokens }) {
  if (IA_MODELO) model = IA_MODELO;
  const response = await fetch(IA_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "HTTP-Referer": "https://peidagogos.org",
      "X-Title": "Peidagogos STEAM",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ model, temperature, max_tokens, messages })
  });
  if (!response.ok) {
    let errText = await response.text();
    try {
      const errObj = JSON.parse(errText);
      if (errObj?.error?.message) errText = errObj.error.message;
    } catch (_) {}
    console.error("OpenRouter respondió", response.status, errText);
    const err = new Error(response.status === 429
      ? "La IA está muy ocupada en este momento. Intenta de nuevo en un minuto."
      : "La IA no pudo crear la actividad en este momento. Intenta de nuevo más tarde.");
    err.status = 502; // nunca 401: el navegador lo tomaría como sesión vencida
    throw err;
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

function elegirModelo(m) {
  return MODELOS_PERMITIDOS.includes(m) ? m : MODELO_POR_DEFECTO;
}

function sinClaveIA(res) {
  if (OPENROUTER_API_KEY.trim()) return false;
  res.status(503).json({ error: "La IA no está configurada en el servidor." });
  return true;
}

app.post("/api/suggest-keywords", async (req, res) => {
  try {
    if (sinClaveIA(res)) return;
    const topic = String(req.body.topic || "").slice(0, 300);
    const grade = String(req.body.grade || "").slice(0, 120);
    if (!topic.trim()) return res.status(400).json({ error: "Escribe primero el tema." });
    const ctx = await exigirCupo(req, res, "sugerir");
    if (!ctx) return;
    const text = await llamarIA({
      model: elegirModelo(req.body.model),
      temperature: 0.5,
      max_tokens: 300,
      messages: [
        {
          role: "system",
          content: "Eres un docente experto en saberes previos. Para el tema y grado indicados, lista exactamente 10 saberes previos: palabras o ideas cortas que el estudiante YA conoce por su vida diaria o por grados anteriores y que sirven de puente para entender el tema. NO incluyas los términos técnicos nuevos del tema. Devuelve únicamente las 10 palabras separadas por comas, sin numeración ni comentarios."
        },
        { role: "user", content: `Tema: ${topic}. Nivel: ${grade}.` }
      ]
    });
    const cupo = await confirmarCupo(ctx, res);
    if (!cupo) return;
    res.json({ keywords: text.trim(), cupo });
  } catch (error) {
    console.error("Error en suggest-keywords:", error);
    res.status(error.status || 500).json({ error: error.status ? error.message : "No se pudo completar la solicitud. Inténtalo de nuevo." });
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    if (sinClaveIA(res)) return;
    const prompt = String(req.body.prompt || "");
    if (!prompt.trim()) return res.status(400).json({ error: "Falta la descripción de la actividad." });
    if (prompt.length > 60000) return res.status(400).json({ error: "La descripción es demasiado larga." });
    const ctx = await exigirCupo(req, res, "generar");
    if (!ctx) return;
    const pedido = {
      model: elegirModelo(req.body.model),
      temperature: 0.3,
      max_tokens: 16000,
      messages: [
        {
          role: "system",
          content: "Eres un desarrollador Frontend Senior y Diseñador Instruccional experto. Devuelve ÚNICAMENTE un archivo HTML completo y 100% funcional dentro de un bloque ```html ... ``` que inicie con <!DOCTYPE html> y termine con </html>. Cero librerías externas ni CDNs. Cero explicaciones antes o después."
        },
        { role: "user", content: prompt }
      ]
    };

    const limpiar = rawText => {
      let clean = rawText.trim();
      const codeBlockMatch = clean.match(/```(?:html)?\s*([\s\S]*?)```/i);
      if (codeBlockMatch && codeBlockMatch[1]) clean = codeBlockMatch[1].trim();
      const doctypeIndex = clean.indexOf("<!DOCTYPE html>");
      if (doctypeIndex !== -1) clean = clean.substring(doctypeIndex);
      const closeHtmlIndex = clean.lastIndexOf("</html>");
      if (closeHtmlIndex !== -1) clean = clean.substring(0, closeHtmlIndex + 7);
      return clean;
    };

    const inicio = Date.now();
    let clean = limpiar(await llamarIA(pedido));
    let revision = validarHtml(clean);
    // Si el archivo salió con fallos que se ven sin ejecutarlo, se pide una vez más (sin gastar otro cupo
    // del docente). Solo si queda tiempo: los servicios gratis cortan las respuestas muy largas.
    if (!revision.ok && Date.now() - inicio < TIEMPO_MAX_REINTENTO_MS) {
      console.warn("Actividad con fallos, se reintenta:", revision.problemas.join(" | "));
      try {
        const segundo = limpiar(await llamarIA(pedido));
        const revision2 = validarHtml(segundo);
        if (revision2.problemas.length <= revision.problemas.length) { clean = segundo; revision = revision2; }
      } catch (e) {
        console.error("El reintento falló, se entrega el primero:", e.message);
      }
    }
    if (!revision.ok) console.warn("Se entrega una actividad con avisos:", revision.problemas.join(" | "));

    const cupo = await confirmarCupo(ctx, res);
    if (!cupo) return;
    res.json({ html: clean, cupo, revisada: revision.ok });
  } catch (error) {
    console.error("Error en generate:", error);
    res.status(error.status || 500).json({ error: error.status ? error.message : "No se pudo completar la solicitud. Inténtalo de nuevo." });
  }
});

// ---- Compartir con la clase (enlace + QR). Solo Plan Pro; el filtro real está en la base de datos. ----
const CODIGO_RE = /^[a-z0-9]{5,12}$/;
const MENSAJES_COMPARTIR = {
  sin_sesion: () => "Tu sesión terminó. Vuelve a entrar con tu cuenta.",
  solo_pro: () => "Compartir con la clase por QR es del Plan Pro.",
  limite_compartidas: l => `Ya tienes ${l} actividades compartidas. Deja de compartir alguna para crear otra.`,
  html_invalido: () => "La actividad está vacía o es demasiado grande para compartirla."
};

async function llamarRPC(nombre, cuerpo, token) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(cuerpo || {})
  });
  if (r.status === 401 || r.status === 403) return { sinSesion: true };
  if (!r.ok) {
    console.error(`${nombre} falló:`, r.status, await r.text().catch(() => ""));
    return { error: true };
  }
  return { data: await r.json() };
}

function tokenDe(req) {
  return (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
}

app.post("/api/compartir", async (req, res) => {
  const token = tokenDe(req);
  if (!token) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  const html = String(req.body.html || "");
  const titulo = String(req.body.titulo || "").slice(0, 120);
  const r = await llamarRPC("compartir_actividad", { p_titulo: titulo, p_html: html }, token);
  if (r.sinSesion) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  if (r.error) return res.status(503).json({ error: "No se pudo compartir ahora. Intenta de nuevo." });
  const d = r.data;
  if (!d.ok) {
    const estado = d.motivo === "sin_sesion" ? 401 : d.motivo === "solo_pro" ? 402 : d.motivo === "limite_compartidas" ? 429 : 400;
    const msg = (MENSAJES_COMPARTIR[d.motivo] || (() => "No se pudo compartir."))(d.limite);
    return res.status(estado).json({ error: msg, codigo: d.motivo });
  }
  res.json({ codigo: d.codigo, url: `https://peidagogos.org/a/${d.codigo}`, activas: d.activas, limite: d.limite });
});

app.get("/api/compartidas", async (req, res) => {
  const token = tokenDe(req);
  if (!token) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  const r = await llamarRPC("mis_compartidas", {}, token);
  if (r.sinSesion) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  if (r.error) return res.status(503).json({ error: "No se pudo cargar la lista." });
  res.json({ compartidas: r.data });
});

app.post("/api/dejar-de-compartir", async (req, res) => {
  const token = tokenDe(req);
  const codigo = String(req.body.codigo || "");
  if (!token) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  if (!CODIGO_RE.test(codigo)) return res.status(400).json({ error: "Código no válido." });
  const r = await llamarRPC("dejar_de_compartir", { p_codigo: codigo }, token);
  if (r.sinSesion) return res.status(401).json({ error: MENSAJES_COMPARTIR.sin_sesion(), codigo: "sin_sesion" });
  if (r.error) return res.status(503).json({ error: "No se pudo dejar de compartir." });
  res.json({ ok: Boolean(r.data) });
});

// Lo que ven los estudiantes al escanear el QR. El HTML lo escribió la IA: se sirve aislado
// (sandbox sin allow-same-origin) para que no pueda tocar la sesión de peidagogos.org.
app.get("/a/:codigo", async (req, res) => {
  const codigo = String(req.params.codigo || "").toLowerCase();
  const noEncontrada = () => res.status(404).type("html").send(
    '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="font-family:sans-serif;text-align:center;padding:3rem 1rem"><h2>Esta actividad ya no está disponible</h2>' +
    '<p>Pídele a tu profe que te comparta el enlace de nuevo.</p></body>');
  if (!CODIGO_RE.test(codigo)) return noEncontrada();
  const r = await llamarRPC("obtener_compartida", { p_codigo: codigo });
  if (r.error) return res.status(503).type("text").send("No se pudo abrir la actividad. Intenta de nuevo.");
  if (!r.data || !r.data.html) return noEncontrada();
  res.set({
    "Content-Security-Policy": "sandbox allow-scripts allow-modals; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex"
  });
  res.type("html").send(r.data.html);
});

// ---- Plan Pro: suscripción mensual con Mercado Pago (Suscripciones / preapproval) ----
// Variables de Render: MP_ACCESS_TOKEN (de la app de Mercado Pago de Peidagogos), SUPABASE_SERVICE_KEY
// (para activar el plan), MP_PRECIO_COP (precio mensual en pesos). Con credenciales de PRUEBA no se cobra nada.
const MP_URL = process.env.MP_URL || "https://api.mercadopago.com";
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN || "";
const MP_PRECIO_COP = Number(process.env.MP_PRECIO_COP || 40000);
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || "";
const SITIO = process.env.SITIO_URL || "https://peidagogos.org";
const DIAS_POR_PAGO = 33; // un mes + unos días de margen si el cobro se demora

async function mp(ruta, opciones = {}) {
  const r = await fetch(`${MP_URL}${ruta}`, {
    ...opciones,
    headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}`, "Content-Type": "application/json", ...(opciones.headers || {}) }
  });
  const datos = await r.json().catch(() => ({}));
  return { ok: r.ok, estado: r.status, datos };
}

async function usuarioDe(token) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => null);
  return u && u.id ? { id: u.id, email: u.email } : null;
}

app.get("/api/plan", async (req, res) => {
  const token = tokenDe(req);
  if (!token) return res.status(401).json({ error: "Entra con tu cuenta.", codigo: "sin_sesion" });
  const u = await usuarioDe(token);
  if (!u) return res.status(401).json({ error: "Tu sesión terminó. Vuelve a entrar con tu cuenta.", codigo: "sin_sesion" });
  const r = await fetch(`${SUPABASE_URL}/rest/v1/planes_pro?select=vence_el&user_id=eq.${u.id}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
  });
  const filas = r.ok ? await r.json().catch(() => []) : [];
  const vence = filas[0] && filas[0].vence_el;
  res.json({ pro: Boolean(vence && new Date(vence) > new Date()), vence_el: vence || null, precio_cop: MP_PRECIO_COP, cobro_activo: Boolean(MP_ACCESS_TOKEN && SUPABASE_SERVICE_KEY) });
});

app.post("/api/suscribirse", async (req, res) => {
  const token = tokenDe(req);
  if (!token) return res.status(401).json({ error: "Entra con tu cuenta para suscribirte.", codigo: "sin_sesion" });
  if (!MP_ACCESS_TOKEN || !SUPABASE_SERVICE_KEY) return res.status(503).json({ error: "Los pagos todavía no están activos. Vuelve pronto." });
  const u = await usuarioDe(token);
  if (!u || !u.email) return res.status(401).json({ error: "Tu sesión terminó. Vuelve a entrar con tu cuenta.", codigo: "sin_sesion" });
  const r = await mp("/preapproval", {
    method: "POST",
    body: JSON.stringify({
      reason: "Peidagogos Plan Pro (mensual)",
      external_reference: u.id,
      payer_email: u.email,
      back_url: `${SITIO}/?pago=ok`,
      status: "pending",
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: MP_PRECIO_COP, currency_id: "COP" }
    })
  });
  if (!r.ok || !r.datos.init_point) {
    console.error("MP preapproval falló:", r.estado, JSON.stringify(r.datos).slice(0, 400));
    return res.status(502).json({ error: "No se pudo iniciar el pago. Intenta de nuevo en un momento." });
  }
  res.json({ url: r.datos.init_point });
});

// Mercado Pago avisa aquí cuando una suscripción cambia o se cobra una cuota. El aviso solo dice QUÉ
// suscripción mirar: el estado real se vuelve a pedir a Mercado Pago con nuestra clave, así un aviso falso no activa nada.
async function activarPlan(userId, suscripcionId) {
  const vence = new Date(Date.now() + DIAS_POR_PAGO * 86400000).toISOString();
  const r = await fetch(`${SUPABASE_URL}/rest/v1/planes_pro?on_conflict=user_id`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify({ user_id: userId, vence_el: vence, suscripcion_mp: suscripcionId, actualizado: new Date().toISOString() })
  });
  if (!r.ok) console.error("No se pudo activar el plan:", r.status, await r.text().catch(() => ""));
  return r.ok;
}

app.post("/api/mp/webhook", async (req, res) => {
  try {
    if (!MP_ACCESS_TOKEN || !SUPABASE_SERVICE_KEY) return res.sendStatus(200);
    const tipo = String(req.body.type || req.query.type || req.body.topic || req.query.topic || "");
    const id = String((req.body.data && req.body.data.id) || req.query["data.id"] || req.query.id || "");
    if (!/^[A-Za-z0-9_-]{5,64}$/.test(id)) return res.sendStatus(200);
    let suscripcionId = id;
    if (tipo.includes("authorized_payment")) {
      const p = await mp(`/authorized_payments/${id}`);
      if (!p.ok || !p.datos.preapproval_id) return res.sendStatus(200);
      if (p.datos.status !== "processed") return res.sendStatus(200); // la cuota se cobró de verdad
      suscripcionId = p.datos.preapproval_id;
    } else if (!tipo.includes("preapproval")) {
      return res.sendStatus(200);
    }
    const s = await mp(`/preapproval/${suscripcionId}`);
    if (s.ok && s.datos.status === "authorized" && /^[0-9a-f-]{36}$/i.test(s.datos.external_reference || "")) {
      await activarPlan(s.datos.external_reference, suscripcionId);
    }
    res.sendStatus(200);
  } catch (e) {
    console.error("Error en webhook de Mercado Pago:", e);
    res.sendStatus(500); // Mercado Pago reintenta
  }
});

app.use("/api", (req, res) => res.status(404).json({ error: "No existe." }));

// Cualquier otra dirección muestra la página principal.
app.get("*", (req, res) => {
  res.sendFile(path.join(raiz, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Servidor Peidagogos STEAM corriendo en el puerto ${PORT}`);
});
