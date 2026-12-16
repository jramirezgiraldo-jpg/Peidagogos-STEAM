const express = require("express");
const path = require("path");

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

// Solo la propia página puede llamar al servidor desde un navegador.
const ORIGENES_PERMITIDOS = [
  "https://peidagogos.org",
  "https://www.peidagogos.org",
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/127\.0\.0\.1:\d+$/
];

app.disable("x-powered-by");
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

// Exige una cuenta y descuenta un cupo del día. Responde al navegador si no se puede.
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
    r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/consumir_cupo`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ tipo })
    });
  } catch (e) {
    res.status(503).json({ error: "No se pudo verificar tu cuenta. Intenta de nuevo en un momento." });
    return null;
  }
  if (r.status === 401 || r.status === 403) {
    res.status(401).json({ error: MENSAJES_LIMITE.sin_sesion(), codigo: "sin_sesion" });
    return null;
  }
  if (!r.ok) {
    console.error("consumir_cupo falló:", r.status, await r.text().catch(() => ""));
    res.status(503).json({ error: "No se pudo verificar tu cupo. Intenta de nuevo en un momento." });
    return null;
  }
  const cupo = await r.json();
  if (!cupo.ok) {
    const msg = (MENSAJES_LIMITE[cupo.motivo] || (() => "No se pudo usar la IA."))(cupo.limite);
    res.status(cupo.motivo === "sin_sesion" ? 401 : 429).json({ error: msg, codigo: cupo.motivo });
    return null;
  }
  return cupo; // { ok, usado, limite }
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
    const cupo = await exigirCupo(req, res, "sugerir");
    if (!cupo) return;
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
    res.json({ keywords: text.trim(), cupo });
  } catch (error) {
    console.error("Error en suggest-keywords:", error);
    res.status(error.status || 500).json({ error: error.message });
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    if (sinClaveIA(res)) return;
    const prompt = String(req.body.prompt || "");
    if (!prompt.trim()) return res.status(400).json({ error: "Falta la descripción de la actividad." });
    if (prompt.length > 60000) return res.status(400).json({ error: "La descripción es demasiado larga." });
    const cupo = await exigirCupo(req, res, "generar");
    if (!cupo) return;
    const rawText = await llamarIA({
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
    });

    let clean = rawText.trim();
    const codeBlockMatch = clean.match(/```(?:html)?\s*([\s\S]*?)```/i);
    if (codeBlockMatch && codeBlockMatch[1]) clean = codeBlockMatch[1].trim();
    const doctypeIndex = clean.indexOf("<!DOCTYPE html>");
    if (doctypeIndex !== -1) clean = clean.substring(doctypeIndex);
    const closeHtmlIndex = clean.lastIndexOf("</html>");
    if (closeHtmlIndex !== -1) clean = clean.substring(0, closeHtmlIndex + 7);

    res.json({ html: clean, cupo });
  } catch (error) {
    console.error("Error en generate:", error);
    res.status(error.status || 500).json({ error: error.message });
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
