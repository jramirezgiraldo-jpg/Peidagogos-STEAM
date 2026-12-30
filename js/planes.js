// Planes de Peidagogos: Gratis y Plan Pro (suscripción mensual con Mercado Pago).
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const aviso = (m, t) => window.showToast && window.showToast(m, t || "info");
  let modal = null;
  let plan = null; // { pro, vence_el, precio_cop, cobro_activo }

  const css = `
  #pei-plan-btn{border:0;border-radius:999px;background:linear-gradient(135deg,#fbbf24,#f97316);color:#0a2540;font-weight:800;font-size:.9rem;padding:9px 18px;cursor:pointer;white-space:nowrap;box-shadow:0 4px 14px rgba(249,115,22,.45);transition:transform .15s}
  #pei-plan-btn::before{content:"★ "}
  #pei-plan-btn:hover{transform:translateY(-1px) scale(1.04)}
  #pei-plan-btn:not(.es-pro){animation:pei-brillo 2.2s ease-out infinite}
  @keyframes pei-brillo{0%{box-shadow:0 0 0 0 rgba(249,115,22,.65)}70%,100%{box-shadow:0 0 0 10px rgba(249,115,22,0)}}
  @media(prefers-reduced-motion:reduce){#pei-plan-btn:not(.es-pro){animation:none}}
  #pei-plan-btn.es-pro{background:#68b92e;color:#fff;box-shadow:none}
  #pei-plan-modal{position:fixed;inset:0;background:rgba(10,37,64,.6);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
  #pei-plan-modal[hidden]{display:none}
  .pei-plan-card{background:#fff;color:#0a2540;border-radius:18px;max-width:640px;width:100%;max-height:92vh;overflow:auto;padding:24px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3)}
  .pei-plan-card h3{margin:0 0 4px;font-size:1.25rem}
  .pei-plan-x{position:absolute;top:10px;right:14px;border:0;background:none;font-size:1.5rem;cursor:pointer;color:#64748b}
  .pei-plan-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
  @media(max-width:560px){.pei-plan-cols{grid-template-columns:1fr}}
  .pei-plan-col{border:1px solid #cbd5e1;border-radius:14px;padding:14px}
  .pei-plan-col.pro{border:2px solid #f59e0b;background:#fffbeb}
  .pei-plan-col h4{margin:0;font-size:1rem}
  .pei-plan-precio{font-size:1.5rem;font-weight:800;margin:4px 0}
  .pei-plan-precio small{font-size:.75rem;font-weight:600;color:#64748b}
  .pei-plan-col ul{margin:8px 0 0;padding-left:18px;font-size:.88rem;line-height:1.5}
  .pei-plan-go{width:100%;margin-top:12px;border:0;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;background:#0a2540;color:#fff;font-size:.95rem}
  .pei-plan-go:disabled{opacity:.6;cursor:default}
  .pei-plan-card{max-width:760px}
  @media(min-width:561px){.pei-plan-cols{grid-template-columns:1fr 1.5fr}}
  .pei-plan-detalle{list-style:none;padding-left:0!important}
  .pei-plan-detalle li{position:relative;padding-left:22px;margin-bottom:9px}
  .pei-plan-detalle li::before{content:"✓";position:absolute;left:0;color:#d97706;font-weight:800}
  .pei-plan-detalle b,.pei-plan-detalle span{display:block}
  .pei-plan-detalle span{font-size:.8rem;color:#64748b;line-height:1.35}
  .pei-plan-incluye{margin:6px 0 0;font-size:.82rem;font-weight:700}
  .pei-plan-nota{font-size:.78rem;color:#64748b;margin:10px 0 0;line-height:1.4}`;

  const pesos = n => "$" + Number(n).toLocaleString("es-CO");

  function crear() {
    modal = document.createElement("div");
    modal.id = "pei-plan-modal";
    modal.hidden = true;
    modal.addEventListener("click", e => { if (e.target === modal) modal.hidden = true; });
    document.body.appendChild(modal);
  }

  async function cab() { return window.peiAuth ? await window.peiAuth.cabecera() : {}; }

  async function cargarPlan() {
    const c = await cab();
    if (!c.Authorization) { plan = null; return null; }
    try {
      const r = await fetch("/api/plan", { headers: c });
      if (!r.ok) return (plan = null);
      plan = await r.json();
    } catch (_) { plan = null; }
    pintarBoton();
    return plan;
  }

  function pintarBoton() {
    const b = $("pei-plan-btn");
    if (!b) return;
    b.textContent = plan && plan.pro ? "Plan Pro ✓" : "Plan Pro";
    b.classList.toggle("es-pro", Boolean(plan && plan.pro));
  }

  async function suscribirse(btn) {
    btn.disabled = true;
    btn.textContent = "Abriendo Mercado Pago…";
    try {
      const r = await fetch("/api/suscribirse", { method: "POST", headers: { "Content-Type": "application/json", ...(await cab()) }, body: "{}" });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { modal.hidden = true; return window.peiAuth && window.peiAuth.sesionVencida(); }
      if (!r.ok || !d.url) throw new Error(d.error || "No se pudo iniciar el pago.");
      window.location.href = d.url;
    } catch (e) {
      aviso(e.message, "error");
      btn.disabled = false;
      btn.textContent = "Suscribirme al Plan Pro";
    }
  }

  async function abrir() {
    if (!modal) crear();
    const c = await cab();
    if (!c.Authorization) {
      aviso("Entra con tu cuenta para ver los planes.", "info");
      return window.peiAuth && window.peiAuth.abrir("inicio");
    }
    await cargarPlan();
    const precio = plan ? pesos(plan.precio_cop) : "";
    const esPro = Boolean(plan && plan.pro);
    const vence = esPro && plan.vence_el ? new Date(plan.vence_el).toLocaleDateString("es-CO", { day: "numeric", month: "long" }) : "";
    modal.innerHTML = `<div class="pei-plan-card"><button class="pei-plan-x" aria-label="Cerrar">×</button>
      <h3>Planes de Peidagogos</h3>
      <div class="pei-plan-cols">
        <div class="pei-plan-col"><h4>Gratis</h4><div class="pei-plan-precio">$0</div>
          <ul><li>Hasta 2 actividades al día</li><li>32 juegos educativos</li><li>Descarga tu actividad</li></ul></div>
        <div class="pei-plan-col pro"><h4>Plan Pro</h4>
          <div class="pei-plan-precio">$20.000 <small>COP al mes</small></div>
          ${esPro ? `<p class="pei-plan-incluye">Tu plan incluye:</p>` : ""}
          <ul class="pei-plan-detalle">
            <li><b>30 actividades al día</b><span>En el plan gratis son 2.</span></li>
            <li><b>60 sugerencias de saberes previos al día</b><span>En el plan gratis son 6.</span></li>
            <li><b>Comparte con código QR y enlace</b><span>Un solo enlace sirve para todo el curso, así sean más de 50. Entran sin crear cuenta.</span></li>
            <li><b>Hasta 30 enlaces abiertos al mismo tiempo</b><span>Si llegas a 30, apagas el de una actividad vieja y compartes una nueva.</span></li>
            <li><b>Sin permanencia</b><span>Cancelas desde Mercado Pago y sigues Pro hasta que termine el mes pagado.</span></li>
          </ul>
          ${esPro
            ? `<button class="pei-plan-go" disabled>Ya eres Pro${vence ? " · renueva cerca del " + vence : ""}</button>`
            : `<button class="pei-plan-go" id="pei-plan-go">Suscribirme al Plan Pro</button>`}
        </div>
      </div>
      <p class="pei-plan-nota">El pago es seguro, lo procesa Mercado Pago. Se cobra una vez al mes de forma automática y puedes cancelar desde tu cuenta de Mercado Pago.</p></div>`;
    modal.querySelector(".pei-plan-x").addEventListener("click", () => (modal.hidden = true));
    const go = modal.querySelector("#pei-plan-go");
    if (go) {
      if (plan && !plan.cobro_activo) { go.textContent = "Muy pronto"; go.disabled = true; }
      else go.addEventListener("click", () => suscribirse(go));
    }
    modal.hidden = false;
  }

  // Al volver de Mercado Pago, el aviso de pago puede tardar unos segundos: se consulta hasta confirmar.
  async function confirmarPagoSiVuelve() {
    const q = new URLSearchParams(location.search);
    if (!q.has("pago")) return;
    history.replaceState(null, "", location.pathname);
    aviso("Estamos confirmando tu pago…", "info");
    for (let i = 0; i < 12; i++) {
      await cargarPlan();
      if (plan && plan.pro) return aviso("¡Listo! Ya tienes el Plan Pro.", "success");
      await new Promise(r => setTimeout(r, 5000));
    }
    aviso("Tu pago aún se está procesando. Si ya pagaste, se activará solo en unos minutos.", "info");
  }

  function iniciar() {
    const chip = $("pei-usuario");
    if (!chip || $("pei-plan-btn")) return;
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    const b = document.createElement("button");
    b.id = "pei-plan-btn";
    b.type = "button";
    b.textContent = "Plan Pro";
    b.addEventListener("click", abrir);
    chip.insertBefore(b, chip.firstChild);
    window.peiPlanes = { abrir };
    setTimeout(async () => { await cargarPlan(); confirmarPagoSiVuelve(); }, 800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
