// Pruebas con servidores falsos (no gasta IA real): node pruebas/ia-respaldos.test.js
const http = require("http");
const assert = require("assert");
const { crearCadenaIA } = require("../ia-respaldos");

const mudo = { log() {}, warn() {}, error() {} };
function falso(codigos) { // codigos: función (n)=>status
  const s = { n: 0 };
  s.srv = http.createServer((req, res) => {
    s.n++;
    const c = codigos(s.n);
    res.writeHead(c, { "Content-Type": "application/json" });
    res.end(c === 200 ? JSON.stringify({ choices: [{ message: { content: "ok-" + s.puerto } }] }) : JSON.stringify({ error: { message: "x" } }));
  });
  return new Promise(r => s.srv.listen(0, "127.0.0.1", () => { s.puerto = s.srv.address().port; s.url = `http://127.0.0.1:${s.puerto}/v1`; r(s); }));
}
const pedido = { model: "m", temperature: 0, max_tokens: 10, messages: [] };
const cfg = (p, resp) => ({ IA_KEY: "k", IA_URL: p.url, IA_RESPALDOS: JSON.stringify(resp) });
const r = (s, nombre) => ({ nombre, url: s.url, key: "k2", modelo: "mm" });

(async () => {
  const sempre = n => 503, ok = () => 200, e401 = () => 401;
  let P, A, B;

  P = await falso(sempre); A = await falso(ok);
  let c = crearCadenaIA({ env: cfg(P, [r(A, "a")]), log: mudo });
  assert.strictEqual((await c.llamarDetalle(pedido)).proveedor, "a"); assert.strictEqual(P.n, 2, "principal 503 reintenta una vez"); console.log("ok 503 -> respaldo 1");

  P = await falso(sempre); A = await falso(sempre); B = await falso(ok);
  c = crearCadenaIA({ env: cfg(P, [r(A, "a"), r(B, "b")]), log: mudo });
  assert.strictEqual((await c.llamarDetalle(pedido)).proveedor, "b"); assert.strictEqual(A.n, 1); console.log("ok 503,503 -> respaldo 2");

  P = await falso(sempre); A = await falso(sempre); B = await falso(sempre);
  c = crearCadenaIA({ env: cfg(P, [r(A, "a"), r(B, "b")]), log: mudo });
  await assert.rejects(() => c.llamar(pedido), e => e.status === 502 && /no pudo/.test(e.message)); console.log("ok todos fallan -> 502");

  P = await falso(sempre); A = await falso(e401); B = await falso(ok);
  c = crearCadenaIA({ env: cfg(P, [r(A, "a"), r(B, "b")]), log: mudo });
  assert.strictEqual((await c.llamarDetalle(pedido)).proveedor, "b"); assert.strictEqual(A.n, 1); console.log("ok 401 se salta");

  // enfriamiento: A siempre 503, tras 3 fallos se salta
  P = await falso(ok); A = await falso(sempre);
  c = crearCadenaIA({ env: { IA_KEY: "", IA_RESPALDOS: JSON.stringify([r(A, "a"), r(P, "p2")]) }, log: mudo });
  for (let i = 0; i < 5; i++) await c.llamar(pedido);
  assert.strictEqual(A.n, 3, "A solo se llama 3 veces"); console.log("ok enfriamiento");

  // sin respaldos: igual que antes, 429 -> mensaje ocupado
  P = await falso(() => 429);
  c = crearCadenaIA({ env: { IA_KEY: "k", IA_URL: P.url }, log: mudo });
  await assert.rejects(() => c.llamar(pedido), e => e.status === 502 && /ocupada/.test(e.message));
  P = await falso(ok); c = crearCadenaIA({ env: { IA_KEY: "k", IA_URL: P.url }, log: mudo });
  assert.strictEqual(await c.llamar(pedido), "ok-" + P.puerto); console.log("ok sin IA_RESPALDOS");

  // evitar: el reintento de HTML usa otro proveedor
  P = await falso(ok); A = await falso(ok);
  c = crearCadenaIA({ env: cfg(P, [r(A, "a")]), log: mudo });
  assert.strictEqual((await c.llamarDetalle(pedido, { evitar: "principal" })).proveedor, "a"); console.log("ok evitar");

  // JSON mal formado
  let avisos = 0;
  c = crearCadenaIA({ env: { IA_KEY: "k", IA_RESPALDOS: "{mal" }, log: { ...mudo, warn() { avisos++; } } });
  assert.ok(c.hayIA() && avisos === 1); console.log("ok JSON malo no rompe");
  process.exit(0);
})().catch(e => { console.error("FALLO", e); process.exit(1); });
