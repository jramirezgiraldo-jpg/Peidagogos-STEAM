const express = require("express");
const crypto = require("crypto");
const path = require("path");
const { validarHtml } = require("./validar-html");
const { crearCadenaIA } = require("./ia-respaldos");

const { rateLimit } = require("express-rate-limit");
const app = express();
const PORT = process.env.PORT || 10000;

// Clave de IA: solo en las variables de entorno de Render, nunca en el código.
// Proveedor principal y respaldos: ver ia-respaldos.js y docs/ia-respaldos.md.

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
  ["", "guias", "privacidad", "terminos"].map(p => `  <url><loc>https://peidagogos.org/${p}</loc></url>`).join("\n") + "\n</urlset>\n"));
app.use("/guias/pdf", express.static(path.join(raiz, "guias", "pdf"), { fallthrough: false }));
app.get("/guias", (req, res) => res.sendFile(path.join(raiz, "guias", "index.html")));
app.get("/privacidad", (req, res) => res.sendFile(path.join(raiz, "legal", "privacidad.html")));
app.get("/terminos", (req, res) => res.sendFile(path.join(raiz, "legal", "terminos.html")));
["manifest.json", "sw.js"].forEach(f => app.get(`/${f}`, (req, res) => res.sendFile(path.join(raiz, f))));

app.get("/api/config", (req, res) => {
  res.json({
    hasServerKey: cadenaIA.hayIA(),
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

const FORMATOS_ESTRUCTURA_PROPIA = ["piano-interactivo", "lectoescritura-adaptada", "lectoescritura-desde-cero"];

const cadenaIA = crearCadenaIA();
const llamarIA = (pedido, opts) => cadenaIA.llamar(pedido, opts);

function elegirModelo(m) {
  return MODELOS_PERMITIDOS.includes(m) ? m : MODELO_POR_DEFECTO;
}

function sinClaveIA(res) {
  if (cadenaIA.hayIA()) return false;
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
    // Lista blanca: cualquier otro valor se trata como el comportamiento por defecto.
    // Los formatos con fases propias (piano y lectoescritura) ignoran "solo el juego" (lista blanca de ids).
    const soloJuego = req.body.modo === "juego" && !FORMATOS_ESTRUCTURA_PROPIA.includes(String(req.body.formato || ""));
    const momento = req.body.momento === "final" ? "final" : "inicio";
    const fraseMomento = momento === "inicio"
      ? "\n\nMOMENTO DEL JUEGO: se jugará AL INICIO de la clase. El juego usa SOLO conceptos previos que los estudiantes ya deberían saber, y NUNCA el contenido nuevo del tema."
      : "\n\nMOMENTO DEL JUEGO: se jugará AL FINAL de la clase. El juego repasa y refuerza los conceptos principales del tema.";
    const pedido = {
      model: elegirModelo(req.body.model),
      temperature: 0.3,
      max_tokens: 16000,
      messages: [
        {
          role: "system",
          content: "Eres un desarrollador Frontend Senior y Diseñador Instruccional experto. Devuelve ÚNICAMENTE un archivo HTML completo y 100% funcional dentro de un bloque ```html ... ``` que inicie con <!DOCTYPE html> y termine con </html>. Cero librerías externas ni CDNs. Cero explicaciones antes o después."
        },
        { role: "user", content: prompt + fraseMomento }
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
    const primero = await cadenaIA.llamarDetalle(pedido);
    let clean = limpiar(primero.texto);
    let revision = validarHtml(clean, { soloJuego });
    // Si el archivo salió con fallos que se ven sin ejecutarlo, se pide una vez más (sin gastar otro cupo
    // del docente). Solo si queda tiempo: los servicios gratis cortan las respuestas muy largas.
    if (!revision.ok && Date.now() - inicio < TIEMPO_MAX_REINTENTO_MS) {
      console.warn("Actividad con fallos, se reintenta:", revision.problemas.join(" | "));
      try {
        const segundo = limpiar(await llamarIA(pedido, { evitar: primero.proveedor }));
        const revision2 = validarHtml(segundo, { soloJuego });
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
const MP_PRECIO_COP = Number(process.env.MP_PRECIO_COP || 20000);
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || "";
const MP_WEBHOOK_SECRET = process.env.MP_WEBHOOK_SECRET || "";
const SITIO = process.env.SITIO_URL || "https://peidagogos.org";

// Sin el secreto del webhook no se podría activar el plan: tampoco se deja pagar.
const cobroListo = () => Boolean(MP_ACCESS_TOKEN && SUPABASE_SERVICE_KEY && MP_WEBHOOK_SECRET);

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
  res.json({ pro: Boolean(vence && new Date(vence) > new Date()), vence_el: vence || null, precio_cop: MP_PRECIO_COP, cobro_activo: cobroListo() });
});

app.post("/api/suscribirse", async (req, res) => {
  const token = tokenDe(req);
  if (!token) return res.status(401).json({ error: "Entra con tu cuenta para suscribirte.", codigo: "sin_sesion" });
  if (!cobroListo()) return res.status(503).json({ error: "Los pagos todavía no están activos. Vuelve pronto." });
  const u = await usuarioDe(token);
  if (!u || !u.email) return res.status(401).json({ error: "Tu sesión terminó. Vuelve a entrar con tu cuenta.", codigo: "sin_sesion" });
  const r = await mp("/preapproval", {
    method: "POST",
    body: JSON.stringify({
      reason: "Peidagogos Plan Pro (mensual)",
      external_reference: u.id,
      payer_email: process.env.MP_PAYER_EMAIL_PRUEBA || u.email, // solo para pruebas: borrar la variable al cobrar de verdad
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

// Mercado Pago avisa aquí cuando se cobra una cuota. El aviso va firmado (x-signature) y solo dice QUÉ
// cobro mirar: el estado real se vuelve a pedir a Mercado Pago con nuestra clave. El plan solo se extiende
// con un cobro procesado Y aprobado, una única vez por cobro (tabla cobros_mp, ver supabase/cobros_mp.sql).
const TS_FUTURO_S = 300, TS_PASADO_S = 86400;

function firmaValida(req, id) {
  const cab = String(req.get("x-signature") || "");
  const partes = {};
  for (const t of cab.split(",")) { const i = t.indexOf("="); if (i > 0) partes[t.slice(0, i).trim()] = t.slice(i + 1).trim(); }
  let ts = Number(partes.ts);
  const v1 = String(partes.v1 || "").toLowerCase();
  if (!Number.isFinite(ts) || ts <= 0 || !/^[0-9a-f]{64}$/.test(v1)) return false;
  if (ts > 1e12) ts = Math.floor(ts / 1000); // milisegundos
  const ahora = Math.floor(Date.now() / 1000);
  if (ts > ahora + TS_FUTURO_S || ts < ahora - TS_PASADO_S) return false;
  const reqId = String(req.get("x-request-id") || "");
  let manifest = "";
  if (id) manifest += `id:${id.toLowerCase()};`;
  if (reqId) manifest += `request-id:${reqId};`;
  manifest += `ts:${partes.ts};`;
  const esperado = crypto.createHmac("sha256", MP_WEBHOOK_SECRET).update(manifest).digest();
  return crypto.timingSafeEqual(esperado, Buffer.from(v1, "hex"));
}

async function conTope(url, opciones) {
  return fetch(url, { ...opciones, signal: AbortSignal.timeout(8000) });
}

app.post("/api/mp/webhook", async (req, res) => {
  try {
    if (!MP_ACCESS_TOKEN || !SUPABASE_SERVICE_KEY || !MP_WEBHOOK_SECRET) {
      console.error("Webhook MP: falta MP_ACCESS_TOKEN, SUPABASE_SERVICE_KEY o MP_WEBHOOK_SECRET");
      return res.sendStatus(503);
    }
    const id = String(req.query["data.id"] || "");
    const idCuerpo = req.body && req.body.data && req.body.data.id;
    if (!firmaValida(req, id)) return res.sendStatus(401);
    if (idCuerpo !== undefined && String(idCuerpo).toLowerCase() !== id.toLowerCase()) return res.sendStatus(401);
    const tipo = String(req.query.type || req.query.topic || (req.body && (req.body.type || req.body.topic)) || "");
    if (!tipo.includes("authorized_payment") || !/^[A-Za-z0-9_-]{5,64}$/.test(id)) return res.sendStatus(200);
    const cobroId = id.toLowerCase();
    const sb = { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, "Content-Type": "application/json" };
    const ya = await conTope(`${SUPABASE_URL}/rest/v1/cobros_mp?select=cobro_id&cobro_id=eq.${encodeURIComponent(cobroId)}`, { headers: sb });
    if (!ya.ok) { console.error("Webhook MP: Supabase", ya.status); return res.sendStatus(500); }
    if ((await ya.json().catch(() => [])).length) return res.sendStatus(200);

    const p = await conTope(`${MP_URL}/authorized_payments/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` } });
    if (p.status === 404) return res.sendStatus(200); // aviso simulado
    if (!p.ok) { console.error("Webhook MP: authorized_payments", p.status); return res.sendStatus(500); }
    const c = await p.json().catch(() => ({}));
    const pago = c.payment || {};
    if (c.status !== "processed" || pago.status !== "approved" || !c.preapproval_id) return res.sendStatus(200);

    const sr = await conTope(`${MP_URL}/preapproval/${encodeURIComponent(c.preapproval_id)}`, { headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` } });
    if (sr.status === 404) return res.sendStatus(200);
    if (!sr.ok) { console.error("Webhook MP: preapproval", sr.status); return res.sendStatus(500); }
    const s = await sr.json().catch(() => ({}));
    const ar = s.auto_recurring || {};
    const monto = Number(c.transaction_amount);
    const usuario = s.external_reference || "";
    if (!/^[0-9a-f-]{36}$/i.test(usuario) || c.currency_id !== "COP" || !(monto > 0) || monto !== Number(ar.transaction_amount)) {
      console.error("Webhook MP: cobro no coincide con la suscripción", cobroId);
      return res.sendStatus(200);
    }
    const fecha = new Date(c.debit_date || c.date_created || Date.now());
    const rr = await conTope(`${SUPABASE_URL}/rest/v1/rpc/registrar_cobro_mp`, {
      method: "POST", headers: sb,
      body: JSON.stringify({
        p_cobro_id: cobroId, p_preapproval_id: String(c.preapproval_id), p_user_id: usuario,
        p_pago_id: String(pago.id || ""), p_monto: monto, p_moneda: "COP", p_estado_pago: "approved",
        p_fecha_cobro: (isNaN(fecha) ? new Date() : fecha).toISOString()
      })
    });
    if (!rr.ok) { console.error("Webhook MP: registrar_cobro_mp", rr.status); return res.sendStatus(500); }
    console.log("Webhook MP: cobro", cobroId, "registrado");
    res.sendStatus(200);
  } catch (e) {
    console.error("Error en webhook de Mercado Pago:", e && e.message);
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
