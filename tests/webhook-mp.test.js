// Prueba local del webhook de Mercado Pago con MP y Supabase falsos. Uso: node tests/webhook-mp.test.js
const http = require("http"), crypto = require("crypto"), { spawn } = require("child_process"), path = require("path");
const SECRET = "clave-de-prueba", USER = "11111111-2222-3333-4444-555555555555";
const estado = { cobros: new Map(), rpc: [], mpCobro: null, mpSusc: null, mpLlamadas: 0 };
const cobroOk = (o = {}) => ({ status: "processed", preapproval_id: "pre1", transaction_amount: 20000, currency_id: "COP", debit_date: "2026-12-01T10:00:00Z", payment: { id: 99, status: "approved" }, ...o });
const suscOk = () => ({ external_reference: USER, auto_recurring: { transaction_amount: 20000 } });
const fake = http.createServer((req, res) => {
  let b = ""; req.on("data", d => b += d); req.on("end", () => {
    const j = (c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.url.startsWith("/authorized_payments/")) { estado.mpLlamadas++; return estado.mpCobro ? j(200, estado.mpCobro) : j(404, {}); }
    if (req.url.startsWith("/preapproval/")) return j(200, estado.mpSusc || suscOk());
    if (req.url.startsWith("/rest/v1/cobros_mp")) { const id = new URL(req.url, "http://x").searchParams.get("cobro_id").replace("eq.", ""); return j(200, estado.cobros.has(id) ? [{ cobro_id: id }] : []); }
    if (req.url.startsWith("/rest/v1/rpc/registrar_cobro_mp")) { const a = JSON.parse(b); estado.rpc.push(a); estado.cobros.set(a.p_cobro_id, a); return j(200, { nuevo: true }); }
    j(404, {});
  });
});
const firmar = (id, rid, ts, sec = SECRET) => crypto.createHmac("sha256", sec).update(`id:${id.toLowerCase()};request-id:${rid};ts:${ts};`).digest("hex");
async function aviso(puerto, { id = "abc12345", ts = Math.floor(Date.now() / 1000), firma, sinCab, idUrl, cuerpo } = {}) {
  const rid = "req-" + Math.random();
  const h = { "Content-Type": "application/json", "x-request-id": rid };
  if (!sinCab) h["x-signature"] = `ts=${ts},v1=${firma || firmar(id, rid, ts)}`;
  const r = await fetch(`http://127.0.0.1:${puerto}/api/mp/webhook?data.id=${idUrl || id}&type=subscription_authorized_payment`, { method: "POST", headers: h, body: JSON.stringify(cuerpo || { type: "subscription_authorized_payment", data: { id } }) });
  return r.status;
}
function arrancar(puerto, pf, extra = {}) {
  return new Promise((ok, no) => {
    const p = spawn(process.execPath, [path.join(__dirname, "..", "server.js")], { env: { ...process.env, PORT: puerto, MP_URL: `http://127.0.0.1:${pf}`, SUPABASE_URL: `http://127.0.0.1:${pf}`, MP_ACCESS_TOKEN: "tk-prueba", SUPABASE_SERVICE_KEY: "sk-prueba", MP_WEBHOOK_SECRET: SECRET, ...extra }, stdio: ["ignore", "pipe", "pipe"] });
    p.stdout.on("data", d => String(d).includes("corriendo") && ok(p)); p.stderr.on("data", () => {}); p.on("error", no);
  });
}
let fallos = 0;
const t = (n, got, want) => { const b = got === want; if (!b) fallos++; console.log((b ? "OK   " : "FALLA") + " " + n + " -> " + got + (b ? "" : " (esperado " + want + ")")); };
(async () => {
  await new Promise(r => fake.listen(0, "127.0.0.1", r)); const pf = fake.address().port;
  const srv = await arrancar(14501, pf);
  const P = 14501, ahora = Math.floor(Date.now() / 1000);
  estado.mpCobro = cobroOk();
  t("firma valida extiende", await aviso(P, { id: "cobro1" }), 200); t("  una extension", estado.rpc.length, 1);
  t("  vence = fecha cobro (RPC recibe fecha)", estado.rpc[0] && estado.rpc[0].p_fecha_cobro, "2026-12-01T10:00:00.000Z");
  t("firma mala", await aviso(P, { id: "cobro2", firma: "0".repeat(64) }), 401);
  t("firma de otro secreto", await aviso(P, { id: "cobro2", firma: firmar("cobro2", "x", ahora, "otra") }), 401);
  t("sin cabecera", await aviso(P, { id: "cobro2", sinCab: true }), 401);
  t("ts viejo (2 dias)", await aviso(P, { id: "cobro3", ts: ahora - 172800 }), 401);
  t("ts futuro (1 h)", await aviso(P, { id: "cobro4", ts: ahora + 3600 }), 401);
  t("cuerpo con otro id", await aviso(P, { id: "cobro5", cuerpo: { data: { id: "otro99999" } } }), 401);
  t("id en mayusculas (firma sobre minusculas)", await aviso(P, { id: "COBRO6" }), 200); t("  extiende", estado.rpc.length, 2);
  const antes = estado.mpLlamadas;
  t("mismo cobro dos veces", await aviso(P, { id: "cobro1" }), 200); t("  sigue en 2 extensiones", estado.rpc.length, 2); t("  sin llamar a MP", estado.mpLlamadas, antes);
  estado.mpCobro = cobroOk({ payment: { id: 5, status: "rejected" } });
  t("processed con pago rechazado", await aviso(P, { id: "cobro7" }), 200); t("  no extiende", estado.rpc.length, 2);
  estado.mpCobro = cobroOk({ transaction_amount: 1000 });
  t("monto distinto", await aviso(P, { id: "cobro8" }), 200); t("  no extiende", estado.rpc.length, 2);
  estado.mpCobro = null;
  t("cobro inexistente en MP", await aviso(P, { id: "cobro9" }), 200);
  srv.kill();
  const srv2 = await arrancar(14502, pf, { MP_WEBHOOK_SECRET: "" });
  t("falta MP_WEBHOOK_SECRET", await aviso(14502, { id: "cobro10" }), 503);
  srv2.kill(); fake.close();
  console.log(fallos ? `${fallos} FALLOS` : "TODO BIEN"); process.exit(fallos ? 1 : 0);
})();
