// Revisión rápida del HTML que escribe la IA, sin ejecutarlo. Detecta los fallos más comunes:
// código con errores de sintaxis, botones que llaman funciones que no existen y archivos cortados.
// No reemplaza jugar la actividad: los errores que solo aparecen al ejecutar no se ven aquí.
const vm = require("vm");

// Nombres que el navegador ya trae y un botón puede llamar.
const GLOBALES = new Set(["alert", "confirm", "prompt", "setTimeout", "setInterval", "clearTimeout", "clearInterval",
  "parseInt", "parseFloat", "String", "Number", "Math", "JSON", "Array", "Object", "Date", "if", "return", "event",
  "this", "window", "document", "location", "history", "navigator", "console", "requestAnimationFrame", "fetch",
  "isNaN", "Boolean", "Promise", "new", "typeof", "function", "void", "print"]);

function scriptsDe(html) {
  return [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
}

function nombresDefinidos(codigo) {
  const n = new Set();
  for (const m of codigo.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)/g)) n.add(m[1]);
  for (const m of codigo.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)) n.add(m[1]);
  for (const m of codigo.matchAll(/\b(?:window|globalThis|self)\.([A-Za-z_$][\w$]*)\s*=/g)) n.add(m[1]);
  // desestructuraciones y listas: const { a, b } = ... / const [a, b] = ...
  for (const m of codigo.matchAll(/\b(?:const|let|var)\s*[{[]([^}\]=]*)[}\]]/g)) m[1].split(",").forEach(x => { const t = x.split(":").pop().split("=")[0].trim(); if (t) n.add(t); });
  return n;
}

const DEL_NAVEGADOR = new Set(["requestAnimationFrame", "cancelAnimationFrame", "getComputedStyle", "matchMedia",
  "addEventListener", "removeEventListener", "dispatchEvent", "postMessage", "scrollTo", "scrollBy", "scroll",
  "focus", "blur", "open", "close", "stop", "alert", "confirm", "prompt", "print", "fetch", "super", "if", "for",
  "while", "switch", "return", "catch", "function", "await"]);

function llamadasSinDefinir(codigo) {
  const definidos = nombresDefinidos(codigo);
  // También cuentan los parámetros (una función que se recibe y se llama) y las clases.
  for (const m of codigo.matchAll(/(?:function\b[^(]*\(([^)]*)\)|\(([^()]*)\)\s*=>|\b([A-Za-z_$][\w$]*)\s*=>|\bclass\s+([A-Za-z_$][\w$]*))/g)) {
    (m[1] || m[2] || m[3] || m[4] || "").split(",").forEach(x => { const t = x.split("=")[0].replace(/[^\w$]/g, ""); if (t) definidos.add(t); });
  }
  const faltan = new Set();
  for (const m of codigo.matchAll(/^[ \t]*([A-Za-z_$][\w$]*)\([^()\n]*\);[ \t]*$/gm)) {
    const n = m[1];
    if (!definidos.has(n) && !DEL_NAVEGADOR.has(n) && !(n in globalThis)) faltan.add(n);
  }
  return [...faltan];
}

// onclick="ir(${opcion.destino})" con destino de texto produce ir(fin-bueno), que falla al tocar.
function textoSinComillas(h) {
  for (const m of h.matchAll(/\bonclick=\\?"[\w$]+\(\s*\$\{\s*[\w$]+\.([\w$]+)\s*\}/g)) {
    if (new RegExp(`\\b${m[1]}["']?\\s*:\\s*["'\`]`).test(h)) return true;
  }
  return false;
}

function validarHtml(html, opciones = {}) {
  const problemas = [];
  const h = String(html || "");
  if (!/^\s*<!DOCTYPE html>/i.test(h)) problemas.push("no empieza con <!DOCTYPE html>");
  if (!/<\/html>\s*$/i.test(h)) problemas.push("el archivo está cortado (no cierra </html>)");
  const scripts = scriptsDe(h);
  if (!scripts.length) problemas.push("no tiene código <script>");
  if (!opciones.soloJuego && !/id=["']zona-lectura["']/i.test(h)) problemas.push("falta la zona de lectura");

  const codigo = scripts.join("\n");
  scripts.forEach((s, i) => {
    try { new vm.Script(s, { filename: `script-${i + 1}` }); }
    catch (e) { problemas.push(`error de sintaxis en el código: ${e.message}`); }
  });

  // Botones del tipo onclick="miFuncion(...)" cuya función no existe en ningún <script>.
  const definidos = nombresDefinidos(codigo);
  const faltan = new Set();
  for (const m of h.matchAll(/\bon(?:click|change|input|submit|keydown|keyup|touchstart|mousedown)\s*=\s*"([^"]*)"|\bon(?:click|change|input|submit|keydown|keyup|touchstart|mousedown)\s*=\s*'([^']*)'/gi)) {
    const cuerpo = m[1] || m[2] || "";
    for (const c of cuerpo.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(/g)) {
      const nombre = c[1];
      if (!GLOBALES.has(nombre) && !definidos.has(nombre)) faltan.add(nombre);
    }
  }
  if (faltan.size) problemas.push(`botones que llaman funciones que no existen: ${[...faltan].slice(0, 5).join(", ")}`);

  // Funciones que se llaman solas en una línea y no están definidas en ninguna parte.
  const sueltas = llamadasSinDefinir(codigo);
  if (sueltas.length) problemas.push(`se llaman funciones que no existen: ${sueltas.slice(0, 5).join(", ")}`);
  if (textoSinComillas(h)) problemas.push("un botón recibe un texto sin comillas en onclick");

  return { ok: problemas.length === 0, problemas };
}

module.exports = { validarHtml };
