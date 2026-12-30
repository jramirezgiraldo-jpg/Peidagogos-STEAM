// Peidagogos STEAM — cuentas de docentes (Supabase Auth, sin librerías externas).
// Muestra la portada a quien no ha entrado y la plataforma a quien sí.
(function () {
  "use strict";

  const CLAVE_SESION = "pei_sesion_v1";
  let cfg = null;          // { supabaseUrl, supabaseAnonKey, limites }
  let sesion = null;       // { access_token, refresh_token, expires_at, user }

  const $ = id => document.getElementById(id);

  function guardar(s) {
    sesion = s;
    if (s) localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
    else localStorage.removeItem(CLAVE_SESION);
  }

  function leerGuardada() {
    try { return JSON.parse(localStorage.getItem(CLAVE_SESION) || "null"); } catch (_) { return null; }
  }

  function aSesion(d) {
    if (!d || !d.access_token) return null;
    return {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      user: d.user ? { id: d.user.id, email: d.user.email, nombre: nombreDe(d.user) } : (sesion && sesion.user)
    };
  }

  function nombreDe(u) {
    const m = u.user_metadata || {};
    return m.nombre || m.full_name || m.name || "";
  }

  async function pedir(ruta, cuerpo, token, metodo) {
    const r = await fetch(`${cfg.supabaseUrl}/auth/v1/${ruta}`, {
      method: metodo || "POST",
      headers: {
        apikey: cfg.supabaseAnonKey,
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(traducir(d.msg || d.error_description || d.message || d.error || `Error ${r.status}`, d.error_code || d.code));
      err.status = r.status;
      throw err;
    }
    return d;
  }

  function traducir(msg, codigo) {
    const m = String(msg).toLowerCase();
    if (codigo === "invalid_credentials" || m.includes("invalid login")) return "Correo o contraseña incorrectos.";
    if (codigo === "user_already_exists" || m.includes("already registered")) return "Ese correo ya tiene cuenta. Usa \"Entrar\".";
    if (codigo === "weak_password" || m.includes("password should")) return "La contraseña debe tener al menos 6 caracteres.";
    if (codigo === "email_not_confirmed" || m.includes("not confirmed")) return "Primero confirma tu correo con el enlace que te enviamos.";
    if (codigo === "over_email_send_rate_limit" || m.includes("rate limit")) return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
    if (m.includes("valid email") || codigo === "validation_failed") return "Revisa que el correo esté bien escrito.";
    return msg;
  }

  // Devuelve un token vigente (lo renueva si está por vencer).
  async function token() {
    if (!sesion) return null;
    const ahora = Math.floor(Date.now() / 1000);
    if (sesion.expires_at - ahora > 60) return sesion.access_token;
    try {
      const d = await pedir("token?grant_type=refresh_token", { refresh_token: sesion.refresh_token });
      guardar(aSesion(d));
      return sesion.access_token;
    } catch (_) {
      guardar(null);
      pintar();
      return null;
    }
  }

  // ---------- Interfaz ----------
  function pintar() {
    const dentro = Boolean(sesion);
    document.body.classList.toggle("pei-dentro", dentro);
    document.body.classList.toggle("pei-fuera", !dentro);
    const chip = $("pei-usuario");
    if (chip) {
      chip.querySelector(".pei-usuario-correo").textContent = dentro ? (sesion.user.nombre || sesion.user.email) : "";
    }
  }

  function abrirModal(modo) {
    if (modo === "inicio" && document.body.classList.contains("pei-solo-correo")) modo = "registro";
    const modal = $("pei-modal");
    modal.classList.remove("hidden");
    modal.dataset.modo = modo;
    const inicio = modo === "inicio";
    $("pei-proveedores").classList.toggle("hidden", !inicio);
    // La autorización de datos (Ley 1581) se pide donde se puede crear una cuenta.
    $("pei-autoriza").classList.toggle("hidden", !inicio && modo !== "registro");
    $("pei-autoriza-aviso").textContent = "";
    $("pei-correo-form").classList.toggle("hidden", inicio);
    if (inicio) {
      $("pei-modal-titulo").textContent = "Entra a Peidagogos";
      return;
    }
    $("pei-modal-titulo").textContent =
      modo === "registro" ? "Crea tu cuenta con correo" :
      modo === "olvido" ? "Recupera tu contraseña" :
      modo === "nueva" ? "Escribe tu nueva contraseña" : "Entra a tu cuenta";
    $("pei-btn-enviar").textContent =
      modo === "registro" ? "Crear cuenta" :
      modo === "olvido" ? "Enviarme un enlace" :
      modo === "nueva" ? "Guardar contraseña" : "Entrar";
    $("pei-campo-nombre").classList.toggle("hidden", modo !== "registro");
    $("pei-campo-correo").classList.toggle("hidden", modo === "nueva");
    $("pei-campo-clave").classList.toggle("hidden", modo === "olvido");
    $("pei-pie-registro").classList.toggle("hidden", modo !== "registro");
    $("pei-pie-entrar").classList.toggle("hidden", modo !== "entrar");
    $("pei-pie-olvido").classList.toggle("hidden", modo !== "olvido" && modo !== "nueva");
    $("pei-clave").autocomplete = modo === "entrar" ? "current-password" : "new-password";
    mensaje("");
    setTimeout(() => (modo === "registro" ? $("pei-nombre") : modo === "nueva" ? $("pei-clave") : $("pei-correo")).focus(), 50);
  }

  function cerrarModal() { $("pei-modal").classList.add("hidden"); }

  function mensaje(texto, tipo) {
    const el = $("pei-mensaje");
    el.textContent = texto;
    el.className = "pei-mensaje" + (tipo ? " " + tipo : "");
  }

  function autorizado() {
    const ok = $("pei-autoriza-casilla").checked;
    $("pei-autoriza-aviso").textContent = ok ? "" : "Marca la casilla de autorización de datos para continuar.";
    return ok;
  }

  async function enviar(e) {
    e.preventDefault();
    const modo = $("pei-modal").dataset.modo;
    if (modo === "registro" && !autorizado()) return;
    const correo = $("pei-correo").value.trim();
    const clave = $("pei-clave").value;
    const nombre = $("pei-nombre").value.trim();
    const btn = $("pei-btn-enviar");
    btn.disabled = true;
    mensaje("Un momento...");
    try {
      if (modo === "registro") {
        const d = await pedir("signup", { email: correo, password: clave, data: { nombre, autorizo_datos: new Date().toISOString() } });
        const s = aSesion(d);
        if (s) {
          guardar(s); pintar(); cerrarModal();
          window.showToast && window.showToast(`¡Bienvenido${nombre ? ", " + nombre : ""}! Ya puedes crear actividades.`, "success");
        } else {
          mensaje("¡Listo! Revisa tu correo y toca el enlace para activar tu cuenta.", "ok");
        }
      } else if (modo === "entrar") {
        const d = await pedir("token?grant_type=password", { email: correo, password: clave });
        guardar(aSesion(d)); pintar(); cerrarModal();
      } else if (modo === "olvido") {
        await pedir("recover", { email: correo });
        mensaje("Si ese correo tiene cuenta, te llegó un enlace para crear una contraseña nueva.", "ok");
      } else if (modo === "nueva") {
        await pedir("user", { password: clave }, await token(), "PUT");
        cerrarModal();
        window.showToast && window.showToast("Contraseña actualizada.", "success");
      }
    } catch (err) {
      mensaje(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  }

  async function salir() {
    const t = sesion && sesion.access_token;
    guardar(null);
    pintar();
    if (t) pedir("logout", null, t).catch(() => {});
  }

  // Vuelve de un enlace del correo (activar cuenta o recuperar contraseña).
  async function leerEnlaceDelCorreo() {
    const h = new URLSearchParams(location.hash.replace(/^#/, ""));
    if (h.get("error_description")) {
      history.replaceState(null, "", location.pathname);
      return { error: h.get("error_description") };
    }
    if (!h.get("access_token")) return null;
    const d = {
      access_token: h.get("access_token"),
      refresh_token: h.get("refresh_token"),
      expires_in: Number(h.get("expires_in") || 3600)
    };
    history.replaceState(null, "", location.pathname);
    try {
      const r = await fetch(`${cfg.supabaseUrl}/auth/v1/user`, {
        headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${d.access_token}` }
      });
      if (r.ok) d.user = await r.json();
    } catch (_) {}
    guardar(aSesion(d));
    return { tipo: h.get("type") };
  }

  function entrarCon(proveedor) {
    const destino = location.origin + location.pathname;
    const extra = proveedor === "azure" ? "&scopes=email" : "";
    location.href = `${cfg.supabaseUrl}/auth/v1/authorize?provider=${proveedor}&redirect_to=${encodeURIComponent(destino)}${extra}`;
  }

  // Muestra solo los botones que ya están activados en Supabase.
  async function revisarProveedores() {
    try {
      const r = await fetch(`${cfg.supabaseUrl}/auth/v1/settings`, { headers: { apikey: cfg.supabaseAnonKey } });
      const ext = (await r.json()).external || {};
      document.querySelectorAll("[data-pei-proveedor]").forEach(b =>
        b.classList.toggle("hidden", !ext[b.dataset.peiProveedor]));
      const ninguno = !ext.google && !ext.azure;
      document.body.classList.toggle("pei-solo-correo", ninguno);
    } catch (_) {}
  }

  function conectarBotones() {
    document.querySelectorAll("[data-pei-proveedor]").forEach(b =>
      b.addEventListener("click", () => { if (autorizado()) entrarCon(b.dataset.peiProveedor); }));
    document.querySelectorAll("[data-pei-abrir]").forEach(b =>
      b.addEventListener("click", () => abrirModal(b.dataset.peiAbrir)));
    $("pei-form").addEventListener("submit", enviar);
    $("pei-cerrar").addEventListener("click", cerrarModal);
    $("pei-modal").addEventListener("click", e => { if (e.target.id === "pei-modal") cerrarModal(); });
    $("pei-salir").addEventListener("click", salir);
  }

  async function iniciar() {
    conectarBotones();
    try {
      const r = await fetch("/api/config");
      cfg = await r.json();
    } catch (_) { cfg = {}; }

    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
      // Servidor sin registro configurado: la portada avisa y no deja entrar.
      document.body.classList.add("pei-sin-registro");
      pintar();
      return;
    }
    if (cfg.limites) {
      document.querySelectorAll("[data-pei-limite]").forEach(el => (el.textContent = cfg.limites.generar));
    }

    revisarProveedores();
    sesion = leerGuardada();
    const enlace = await leerEnlaceDelCorreo();
    if (sesion) await token();
    pintar();
    if (enlace && enlace.error) { abrirModal("inicio"); mensaje(enlace.error, "error"); }
    else if (enlace && enlace.tipo === "recovery") abrirModal("nueva");
    else if (enlace && sesion) window.showToast && window.showToast(`¡Hola${sesion.user.nombre ? ", " + sesion.user.nombre : ""}! Ya puedes crear actividades.`, "success");
  }

  window.peiAuth = {
    // Cabecera para las llamadas al servidor de Peidagogos.
    cabecera: async () => {
      const t = await token();
      return t ? { Authorization: `Bearer ${t}` } : {};
    },
    sesionVencida: () => { guardar(null); pintar(); abrirModal("inicio"); },
    mostrarCupo: cupo => {
      if (!cupo || !cupo.limite) return;
      const quedan = Math.max(0, cupo.limite - cupo.usado);
      window.showToast && window.showToast(`Te quedan ${quedan} de ${cupo.limite} actividades hoy.`, "info");
    },
    abrir: abrirModal
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
