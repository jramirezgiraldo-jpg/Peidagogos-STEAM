// Cadena ordenada de proveedores de IA (todos compatibles con la API de OpenAI).
// Principal: IA_KEY / IA_URL / IA_MODELO. Respaldos: IA_RESPALDOS (JSON). Ver docs/ia-respaldos.md.
const TOPE_TOTAL_MS = 75000;      // tope de toda la cadena por petición
const REINTENTO_503_MS = 2000;    // un solo reintento corto dentro del principal
const FALLOS_PARA_ENFRIAR = 3;
const ENFRIAMIENTO_MS = 60000;

function leerProveedores(env, log) {
  const lista = [];
  const keyPrincipal = env.IA_KEY || env.OPENROUTER_API_KEY || env.VITE_OPENROUTER_API_KEY || "";
  if (keyPrincipal.trim()) {
    lista.push({
      nombre: "principal",
      url: env.IA_URL || "https://openrouter.ai/api/v1/chat/completions",
      key: keyPrincipal,
      modelo: env.IA_MODELO || ""
    });
  }
  const crudo = (env.IA_RESPALDOS || "").trim();
  if (crudo) {
    try {
      const arr = JSON.parse(crudo);
      if (!Array.isArray(arr)) throw new Error("no es una lista");
      arr.forEach((r, i) => {
        const nombre = String((r && r.nombre) || `respaldo${i + 1}`).slice(0, 40);
        const key = (r && (r.key || (r.key_env && env[r.key_env]))) || "";
        if (!r || typeof r.url !== "string" || !/^https?:\/\//.test(r.url) || !key) {
          log.warn(`IA_RESPALDOS: se ignora "${nombre}" (falta url válida o clave).`);
          return;
        }
        lista.push({ nombre, url: r.url, key: String(key), modelo: r.modelo ? String(r.modelo) : "" });
      });
    } catch (e) {
      log.warn("IA_RESPALDOS no es un JSON válido, se ignora:", e.message);
    }
  }
  return lista;
}

function crearCadenaIA({ env = process.env, fetchFn = fetch, log = console, ahora = Date.now } = {}) {
  const proveedores = leerProveedores(env, log);
  const estado = new Map(proveedores.map(p => [p.nombre, { fallos: 0, hasta: 0 }]));
  const dormir = ms => new Promise(r => setTimeout(r, ms));

  async function intentar(p, pedido, restante) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), Math.max(1000, restante));
    try {
      const resp = await fetchFn(p.url, {
        method: "POST",
        signal: ctl.signal,
        headers: {
          Authorization: `Bearer ${p.key}`,
          "HTTP-Referer": "https://peidagogos.org",
          "X-Title": "Peidagogos STEAM",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: p.modelo || pedido.model,
          temperature: pedido.temperature,
          max_tokens: pedido.max_tokens,
          messages: pedido.messages
        })
      });
      if (!resp.ok) {
        let msg = await resp.text();
        try { const o = JSON.parse(msg); if (o?.error?.message) msg = o.error.message; } catch (_) {}
        return { ok: false, status: resp.status, msg: String(msg).slice(0, 300) };
      }
      const data = await resp.json();
      const texto = data.choices?.[0]?.message?.content || "";
      if (!texto) return { ok: false, status: 502, msg: "respuesta vacía" };
      return { ok: true, texto };
    } catch (e) {
      return { ok: false, status: 0, msg: e.name === "AbortError" ? "tiempo agotado" : "error de red" };
    } finally {
      clearTimeout(t);
    }
  }

  const transitorio = s => s === 0 || s === 429 || s >= 500;

  // opts.evitar: nombre de un proveedor que se prueba al final (para el reintento del HTML roto).
  async function llamarDetalle(pedido, opts = {}) {
    const inicio = ahora();
    let orden = proveedores.slice();
    if (opts.evitar) orden = orden.filter(p => p.nombre !== opts.evitar).concat(orden.filter(p => p.nombre === opts.evitar));
    const activos = orden.filter(p => estado.get(p.nombre).hasta <= inicio);
    if (activos.length) orden = activos; // si todos están enfriando, se prueban todos igualmente
    let hubo429 = false;
    for (const p of orden) {
      const est = estado.get(p.nombre);
      let r;
      for (let n = 0; n < 2; n++) {
        const restante = TOPE_TOTAL_MS - (ahora() - inicio);
        if (restante < 1000) { r = { ok: false, status: 0, msg: "tope total agotado" }; break; }
        r = await intentar(p, pedido, restante);
        const esPrincipal = p === proveedores[0] && p.nombre === "principal";
        if (r.ok || !(esPrincipal && r.status === 503 && n === 0)) break;
        log.warn(`IA ${p.nombre}: 503, reintento en 2 s`);
        await dormir(REINTENTO_503_MS);
      }
      if (r.ok) {
        est.fallos = 0;
        log.log(`IA respondió: ${p.nombre} en ${((ahora() - inicio) / 1000).toFixed(1)} s`);
        return { texto: r.texto, proveedor: p.nombre };
      }
      log.error(`IA ${p.nombre} falló: ${r.status || "sin respuesta"} ${r.msg}`);
      if (r.status === 429) hubo429 = true;
      if (transitorio(r.status)) {
        est.fallos++;
        if (est.fallos >= FALLOS_PARA_ENFRIAR) {
          est.fallos = 0;
          est.hasta = ahora() + ENFRIAMIENTO_MS;
          log.warn(`IA ${p.nombre}: ${FALLOS_PARA_ENFRIAR} fallos seguidos, se salta 60 s`);
        }
      }
      if (ahora() - inicio >= TOPE_TOTAL_MS) break;
    }
    const err = new Error(hubo429
      ? "La IA está muy ocupada en este momento. Intenta de nuevo en un minuto."
      : "La IA no pudo crear la actividad en este momento. Intenta de nuevo más tarde.");
    err.status = 502; // nunca 401: el navegador lo tomaría como sesión vencida
    throw err;
  }

  return {
    hayIA: () => proveedores.length > 0,
    llamarDetalle,
    llamar: async (pedido, opts) => (await llamarDetalle(pedido, opts)).texto
  };
}

module.exports = { crearCadenaIA };
