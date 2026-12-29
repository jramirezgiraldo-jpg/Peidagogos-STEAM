// Desordena las opciones de respuesta de las actividades: la inteligencia artificial suele
// poner la correcta de primera. Se añade al HTML igual que los arreglos para celular.
(function () {
  // Corre DENTRO de la actividad (se copia como texto): no puede usar nada de fuera.
  function dentroDelJuego() {
    const NOMBRE = /opci|option|respuesta|answer|alternativ|choice|razon|decision|camino/i;
    const APARTE = /^(siguiente|continuar|comprobar|verificar|pista|reiniciar|volver|jugar|cerrar)/i;
    const antes = new WeakMap();
    const texto = el => el.textContent.trim();
    const nombre = el => (el.id || "") + " " + (el.getAttribute("class") || "");
    const esOpcion = el => el.matches("button, label, li, [onclick], [role=button], [role=radio]") || NOMBRE.test(nombre(el));
    // La letra "A)", "B." de cada opción, si la trae escrita
    const letra = el => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode()) && !n.nodeValue.trim());
      const m = n && n.nodeValue.match(/^(\s*)([A-F])(?=[).:\-]|\s*$)/);
      return m ? { n, m } : null;
    };

    function barajar(caja) {
      const hijos = Array.from(caja.children).filter(h => !/^(SCRIPT|STYLE|BR)$/.test(h.tagName));
      const opciones = hijos.filter(h => esOpcion(h) && !APARTE.test(texto(h)));
      if (opciones.length < 2 || opciones.length > 6) return;
      // Las opciones numeradas ("1) ...") se dejan en orden: el número puede formar parte de un código
      if (opciones.some(o => /^\d[).:\-](?!\d)/.test(texto(o)))) return;
      if (!NOMBRE.test(nombre(caja)) && !opciones.every(o => NOMBRE.test(nombre(o)))) return;
      // Ni teclados (una sola letra o cifra) ni verdadero/falso, que tienen su orden natural
      if (opciones.every(o => texto(o).length < 2) || opciones.some(o => /^(verdadero|falso|sí|si|no)$/i.test(texto(o)))) return;
      // Solo se vuelve a barajar cuando cambia la pregunta, no cuando se marca un acierto o un error
      const nuevas = opciones.filter(o => { const a = antes.get(o); return a === undefined || !texto(o).includes(a); });
      if (nuevas.length * 2 <= opciones.length) return;

      // Se cambia solo el orden en pantalla: el juego sigue contando las opciones como antes
      const orden = opciones.map((_, i) => i);
      for (let i = orden.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [orden[i], orden[j]] = [orden[j], orden[i]];
      }
      if (!/flex|grid/.test(getComputedStyle(caja).display) && getComputedStyle(caja).display !== "none") {
        caja.style.display = "flex";
        caja.style.flexDirection = "column";
        caja.style.gap = caja.style.gap || "8px";
      }
      hijos.forEach(h => { h.style.order = 99; });
      opciones.forEach((o, i) => { o.style.order = orden[i]; });
      const letras = opciones.map(letra);
      if (letras.every(Boolean)) {
        letras.forEach((l, i) => { l.n.nodeValue = l.n.nodeValue.replace(l.m[0], l.m[1] + "ABCDEF"[orden[i]]); });
      }
      opciones.forEach(o => antes.set(o, texto(o).replace(/^[A-F][).:\-]?\s*/, "")));
    }

    const revisar = () => document.querySelectorAll("body, body *").forEach(el => { if (el.children.length > 1) barajar(el); });
    document.addEventListener("DOMContentLoaded", () => {
      revisar();
      new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }

  const adaptar = window.adaptarAlCelular;
  window.adaptarAlCelular = function (html) {
    const listo = adaptar(html);
    if (!listo || listo.includes('id="pei-barajar"')) return listo;
    const guion = '<script id="pei-barajar">(' + dentroDelJuego.toString() + ")();<\/script>";
    const cabeza = listo.match(/<head[^>]*>/i);
    return cabeza ? listo.replace(cabeza[0], () => cabeza[0] + guion) : listo.replace(/^(\s*<!doctype[^>]*>)?/i, m => m + guion);
  };
})();
