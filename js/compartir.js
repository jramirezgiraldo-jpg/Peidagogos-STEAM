// Compartir una actividad con la clase: enlace corto + QR propio de cada actividad (Plan Pro).
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const aviso = (msg, tipo) => window.showToast && window.showToast(msg, tipo || "info");
  let modal = null;

  const css = `
  #pei-share-btn .pei-pro{font-size:.62rem;font-weight:800;letter-spacing:.04em;background:#f59e0b;color:#fff;border-radius:999px;padding:1px 6px;margin-left:4px}
  #pei-share-modal{position:fixed;inset:0;background:rgba(10,37,64,.6);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
  #pei-share-modal[hidden]{display:none}
  .pei-share-card{background:#fff;color:#0a2540;border-radius:18px;max-width:420px;width:100%;max-height:92vh;overflow:auto;padding:22px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit}
  .pei-share-card h3{margin:0 0 6px;font-size:1.15rem}
  .pei-share-card p{margin:6px 0;font-size:.92rem;line-height:1.4}
  .pei-share-x{position:absolute;top:10px;right:14px;border:0;background:none;font-size:1.5rem;cursor:pointer;color:#64748b}
  .pei-share-qr{display:flex;justify-content:center;margin:14px 0}
  .pei-share-qr svg{width:220px;height:220px}
  .pei-share-url{display:flex;gap:6px}
  .pei-share-url input{flex:1;min-width:0;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.85rem}
  .pei-share-btn{border:0;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer;background:#0a2540;color:#fff;font-size:.88rem}
  .pei-share-btn.sec{background:#e2e8f0;color:#0a2540}
  .pei-share-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
  .pei-share-list{margin-top:16px;border-top:1px solid #e2e8f0;padding-top:10px}
  .pei-share-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;font-size:.85rem}
  .pei-share-item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pei-share-nota{flex-basis:100%;margin:6px 2px 0;font-size:.8rem;line-height:1.4;color:#64748b}
  .pei-share-nota b{color:#0a2540}
  #pei-share-full{position:fixed;inset:0;background:#fff;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;cursor:pointer;color:#0a2540;text-align:center;padding:20px}
  #pei-share-full svg{width:min(70vh,80vw);height:min(70vh,80vw)}
  #pei-share-full b{font-size:clamp(1.2rem,3.4vw,2rem);word-break:break-all}`;

  function crearModal() {
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    modal = document.createElement("div");
    modal.id = "pei-share-modal";
    modal.hidden = true;
    modal.addEventListener("click", e => { if (e.target === modal) cerrar(); });
    document.body.appendChild(modal);
  }

  function cerrar() { modal.hidden = true; modal.innerHTML = ""; }

  function tarjeta(html) {
    modal.innerHTML = `<div class="pei-share-card"><button class="pei-share-x" aria-label="Cerrar">×</button>${html}</div>`;
    modal.querySelector(".pei-share-x").addEventListener("click", cerrar);
    modal.hidden = false;
    return modal.querySelector(".pei-share-card");
  }

  function qrSvg(url) {
    const qr = window.qrcode(0, "M");
    qr.addData(url);
    qr.make();
    return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  async function llamar(ruta, opciones) {
    const cab = window.peiAuth ? await window.peiAuth.cabecera() : {};
    const r = await fetch(ruta, {
      ...opciones,
      headers: { "Content-Type": "application/json", ...cab }
    });
    const datos = await r.json().catch(() => ({}));
    return { ok: r.ok, estado: r.status, datos };
  }

  function mostrarSoloPro() {
    const c = tarjeta(`
      <h3>Compartir con la clase es del Plan Pro</h3>
      <p>Con el Plan Pro generas un <b>QR propio para cada actividad</b>. Todos tus estudiantes con acceso a internet pueden entrar a la misma actividad al mismo tiempo desde su celular, solo con escanear el código; no instalan nada ni crean cuenta.</p>
      <p style="color:#64748b">Estadísticas en vivo: en desarrollo.</p>
      <p><b>20.000 COP al mes</b>. Mientras tanto puedes descargar tu actividad y compartir el archivo.</p>
      <div class="pei-share-row"><button class="pei-share-btn" id="pei-share-ok">Ver el Plan Pro</button><button class="pei-share-btn sec" id="pei-share-no">Ahora no</button></div>`);
    c.querySelector("#pei-share-no").addEventListener("click", cerrar);
    c.querySelector("#pei-share-ok").addEventListener("click", () => { cerrar(); window.peiPlanes && window.peiPlanes.abrir(); });
  }

  function pantallaCompleta(url) {
    const f = document.createElement("div");
    f.id = "pei-share-full";
    f.innerHTML = `${qrSvg(url)}<b>${esc(url.replace(/^https?:\/\//, ""))}</b><small>Toca para cerrar</small>`;
    f.addEventListener("click", () => f.remove());
    document.body.appendChild(f);
  }

  async function listaActivas(contenedor) {
    const r = await llamar("/api/compartidas", { method: "GET" });
    if (!r.ok) { contenedor.innerHTML = ""; return; }
    const items = r.datos.compartidas || [];
    contenedor.innerHTML = items.length
      ? `<b style="font-size:.88rem">Tus enlaces activos (${items.length})</b>` +
        items.map(i => `<div class="pei-share-item"><span title="${esc(i.titulo)}">${esc(i.titulo)} · ${esc(i.codigo)}</span>` +
          `<button class="pei-share-btn sec" data-codigo="${esc(i.codigo)}">Dejar de compartir</button></div>`).join("")
      : "";
    contenedor.querySelectorAll("[data-codigo]").forEach(b => b.addEventListener("click", async () => {
      b.disabled = true;
      const q = await llamar("/api/dejar-de-compartir", { method: "POST", body: JSON.stringify({ codigo: b.dataset.codigo }) });
      aviso(q.ok ? "Listo: ese enlace ya no abre la actividad." : (q.datos.error || "No se pudo."), q.ok ? "success" : "error");
      listaActivas(contenedor);
    }));
  }

  async function compartir() {
    const frame = $("preview-iframe");
    const html = frame && frame.srcdoc;
    if (!html || html.length < 50) return aviso("Primero crea o abre una actividad.", "warning");
    if (!window.qrcode) return aviso("No se pudo cargar el generador de QR. Recarga la página.", "error");

    const cab = window.peiAuth ? await window.peiAuth.cabecera() : {};
    if (!cab.Authorization) {
      aviso("Entra con tu cuenta para compartir con la clase.", "info");
      return window.peiAuth && window.peiAuth.abrir("inicio");
    }

    const titulo = (html.match(/<title[^>]*>([^<]{1,120})<\/title>/i) || [])[1]
      || ($("topic-input") && $("topic-input").value) || "Actividad";
    const c = tarjeta("<h3>Creando tu enlace…</h3>");
    const r = await llamar("/api/compartir", { method: "POST", body: JSON.stringify({ titulo: titulo.trim(), html }) });

    if (r.estado === 401) { cerrar(); return window.peiAuth && window.peiAuth.sesionVencida(); }
    if (r.estado === 402) return mostrarSoloPro();
    if (!r.ok) {
      c.innerHTML = `<button class="pei-share-x" aria-label="Cerrar">×</button><h3>No se pudo compartir</h3><p>${esc(r.datos.error || "Intenta de nuevo.")}</p>`;
      c.querySelector(".pei-share-x").addEventListener("click", cerrar);
      return;
    }

    const { url } = r.datos;
    const t = tarjeta(`
      <h3>Comparte con tu clase</h3>
      <p>Tus estudiantes escanean el QR con la cámara del celular y juegan al instante.</p>
      <div class="pei-share-qr">${qrSvg(url)}</div>
      <div class="pei-share-url"><input id="pei-share-url" readonly value="${esc(url)}"><button class="pei-share-btn" id="pei-share-copy">Copiar</button></div>
      <div class="pei-share-row"><button class="pei-share-btn sec" id="pei-share-full-btn">Proyectar QR</button></div>
      <div class="pei-share-list" id="pei-share-list"></div>`);
    t.querySelector("#pei-share-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); aviso("Enlace copiado.", "success"); }
      catch (_) { t.querySelector("#pei-share-url").select(); }
    });
    t.querySelector("#pei-share-full-btn").addEventListener("click", () => pantallaCompleta(url));
    listaActivas(t.querySelector("#pei-share-list"));
  }

  function iniciar() {
    const descargar = $("download-btn");
    if (!descargar || $("pei-share-btn")) return;
    crearModal();
    const b = document.createElement("button");
    b.id = "pei-share-btn";
    b.className = "btn-action";
    b.title = "Genera un QR y un enlace para que tus estudiantes jueguen desde su celular";
    b.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v3M14 20h3m3 0v1"/></svg><span>Compartir con la clase (QR)</span><span class="pei-pro">PRO</span>`;
    b.addEventListener("click", compartir);
    descargar.parentNode.insertBefore(b, descargar);
    const nota = document.createElement("p");
    nota.className = "pei-share-nota";
    nota.innerHTML = `<b>Compartir con la clase (Plan Pro):</b> todos tus estudiantes con internet entran a la misma actividad al mismo tiempo desde su celular, al escanear el código. Estadísticas en vivo: en desarrollo.`;
    descargar.parentNode.appendChild(nota);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
