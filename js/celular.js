// Arreglos para que las actividades se usen con el dedo. Se añaden al HTML al mostrarlo,
// compartirlo o descargarlo; así sirven también para las actividades ya guardadas.
(function () {
  // Corre DENTRO de la actividad (se copia como texto): no puede usar nada de fuera.
  function dentroDelJuego() {
    // En computador no cambia nada
    if (!window.matchMedia("(any-pointer: coarse)").matches && !(navigator.maxTouchPoints > 0)) return;

    // Se anota qué piezas se arrastran: las que escuchan el movimiento del dedo
    const arrastrables = new Set();
    const original = EventTarget.prototype.addEventListener;
    // Un "touchstart/touchmove" que solo anula el gesto impide desplazar (y hasta tocar):
    // no se instala, salvo en juegos que arrastran con "pointermove"
    const soloAnula = f => typeof f === "function" &&
      /^function\s*\w*\s*\(\s*(\w+)\s*\)\s*\{\s*\1\.preventDefault\(\);?\s*\}$/.test(String(f));
    const arrastraConPuntero = () => Array.from(document.scripts).some(s => s.id !== "pei-celular" && /pointermove/.test(s.textContent));
    EventTarget.prototype.addEventListener = function (tipo, funcion) {
      if (/^touch(start|move)$/.test(tipo) && soloAnula(funcion) && !arrastraConPuntero()) return;
      if (/^(pointerdown|pointermove|touchstart|touchmove)$/.test(tipo) && this instanceof Element &&
          this !== document.body && this !== document.documentElement) arrastrables.add(this);
      return original.apply(this, arguments);
    };
    const seArrastra = el => {
      const conMovimiento = Array.from(document.scripts).some(s => s.id !== "pei-celular" && /(pointer|touch)move/.test(s.textContent));
      if (!conMovimiento) return false;
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        if (arrastrables.has(e) && e.offsetHeight < innerHeight * 0.75) return true;
      }
      return false;
    };

    // 1. El juego no debe impedir desplazar la pantalla ni hacer zoom, salvo en lo que se arrastra
    function liberar() {
      document.querySelectorAll("body, body *").forEach(el => {
        if (getComputedStyle(el).touchAction !== "none") return;
        el.style.setProperty("touch-action", seArrastra(el) ? "pinch-zoom" : "manipulation", "important");
      });
    }

    // 2. Lo que sea más ancho que la pantalla se reduce hasta que quepa (luego se amplía con dos dedos)
    function ajustar() {
      const ancho = document.documentElement.clientWidth;
      if (!ancho || document.documentElement.scrollWidth <= ancho + 2) return;
      const medida = el => Math.max(el.offsetWidth || 0, getComputedStyle(el).overflowX === "visible" ? el.scrollWidth : 0);
      const anchos = Array.from(document.body.querySelectorAll("*")).filter(el => el.offsetWidth && medida(el) > ancho + 2);
      anchos.filter(el => !anchos.some(o => o !== el && el.contains(o))).forEach(el => {
        if (el.dataset.peiAjuste) return;
        const p = el.parentElement, e = getComputedStyle(p);
        const hueco = Math.min(p.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight), ancho - 16);
        el.dataset.peiAjuste = "1";
        el.style.zoom = Math.max(0.5, hueco / medida(el));
      });
    }

    // Un deslizamiento para desplazar no cuenta como toque en la pieza
    let inicio = null, movio = false;
    original.call(window, "touchstart", e => { inicio = e.touches[0]; movio = false; }, { capture: true, passive: true });
    original.call(window, "touchmove", e => {
      const t = e.touches[0];
      if (inicio && Math.hypot(t.clientX - inicio.clientX, t.clientY - inicio.clientY) > 12) movio = true;
    }, { capture: true, passive: true });
    original.call(window, "touchend", e => { if (movio && !seArrastra(e.target)) e.stopPropagation(); }, { capture: true, passive: true });

    let espera;
    const revisar = () => { clearTimeout(espera); espera = setTimeout(() => { liberar(); ajustar(); }, 150); };
    original.call(document, "DOMContentLoaded", () => {
      revisar();
      new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
    });
    original.call(window, "load", revisar);
    original.call(document, "click", revisar, true);
    original.call(window, "resize", () => {
      document.querySelectorAll("[data-pei-ajuste]").forEach(el => { el.style.zoom = ""; delete el.dataset.peiAjuste; });
      revisar();
    });
  }

  window.adaptarAlCelular = function (html) {
    if (!html || html.includes('id="pei-celular"')) return html;
    const guion = '<script id="pei-celular">(' + dentroDelJuego.toString() + ")();<\/script>";
    // Se permite el zoom también en la pestaña nueva, la descarga y el enlace compartido
    const conZoom = html.replace(/<meta[^>]+name=["']viewport["'][^>]*>/i, '<meta name="viewport" content="width=device-width, initial-scale=1">');
    const cabeza = conZoom.match(/<head[^>]*>/i);
    return cabeza ? conZoom.replace(cabeza[0], () => cabeza[0] + guion) : conZoom.replace(/^(\s*<!doctype[^>]*>)?/i, m => m + guion);
  };
})();
