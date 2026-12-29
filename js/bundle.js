// PEIDAGOGOS STEAM BUNDLE AUTO-CONTENIDO (CERO ERRORES DE CORS EN FILE:///)
(function() {
// Catálogo completo de las 32 actividades pedagógicas con metadatos y prompts
const COMMON_PHASE_3 = `

FASE 3: LECTURA TEÓRICA Y TALLER DE REPASO (SIEMPRE VISIBLES DEBAJO DEL JUEGO)
Para consolidar el aprendizaje, debes generar e incrustar estáticamente en el HTML una sección pedagógica que esté SIEMPRE VISIBLE en la página, ubicada exactamente debajo del contenedor del juego interactivo. NO la ocultes, NO la pongas dentro de modales y NO esperes a que termine el juego para mostrarla. El estudiante debe poder ver el juego arriba y simplemente hacer scroll hacia abajo para leer el texto en cualquier momento.

Estructura HTML esperada:
<main>
  <section id="zona-juego">...</section>
  <section id="zona-lectura">...</section>
</main>

Esta sección debe contener:
1. Un artículo teórico profundo, bien redactado y estructurado sobre el tema principal (MÍNIMO 500 PALABRAS). Usa encabezados (h2, h3), párrafos claros y viñetas para facilitar la lectura.
2. Un 'Taller de Repaso' consistente en 10 actividades basadas estrictamente en el artículo teórico generado.

IMPORTANTE PARA EL TALLER:
- Añade un mensaje inicial destacando la siguiente instrucción: "Escribe y resuelve estas actividades en tu cuaderno".
- Las 10 preguntas/actividades deben alternarse obligatoriamente entre diferentes formatos: responder directamente, analizar críticamente, dibujar o ilustrar conceptos, y elaborar mapas mentales o conceptuales.

Diseño de la Fase 3: Fondo claro, tipografía orientada a la lectura (buen tamaño e interlineado amplio), márgenes amplios (padding) y un contenedor tipo 'artículo' que sea responsivo y encaje perfectamente en móviles.

REQUISITO TÉCNICO CRÍTICO 1 (MODO OFFLINE 100%):
El archivo HTML generado DEBE funcionar perfectamente SIN conexión a internet en los computadores del colegio. 
- ESTRICTAMENTE PROHIBIDO usar CDNs o enlaces externos para estilos, iconos o fuentes (ej. CERO Google Fonts, FontAwesome, Bootstrap, o Tailwind por CDN).
- Todo el CSS debe estar incrustado. Usa EXCLUSIVAMENTE tipografías seguras y estándar del sistema operativo (ej. font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif).
- Si necesitas iconos visuales, dibújalos obligatoriamente usando código SVG incrustado directamente dentro del HTML.

REQUISITO TÉCNICO CRÍTICO 2 (DISEÑO 100% RESPONSIVO Y PREVENCIÓN DE BUGS):
- Es OBLIGATORIO usar <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">.
- PROHIBIDO usar anchos fijos en píxeles (ej. width: 800px). Los contenedores del juego DEBEN tener un 'max-width' (ej. 800px o 600px) y 'margin: 0 auto' para centrarse en monitores de PC sin deformarse, y usar 'width: 100%' para dispositivos móviles.
- Tipografía elástica: Usa funciones matemáticas CSS como 'clamp(12px, 3vw, 18px)' para los textos de los juegos, de modo que escalen perfectamente.
- CRÍTICO: Todos los tableros de juego, cuadrículas o lienzos táctiles DEBEN incluir en su CSS 'touch-action: none' y 'user-select: none' para evitar el scroll o zoom accidental al arrastrar el dedo en celulares.

REGLA SUPREMA DE GENERACIÓN Y DESARROLLO (ESTRICTA Y OBLIGATORIA):
1. EL JUEGO INTERACTIVO ES LA MÁXIMA PRIORIDAD: Debes programar TODO el código JavaScript completo y 100% funcional del juego dentro de la etiqueta <script>. ESTÁ TERMINANTEMENTE PROHIBIDO omitir código, usar '// código aquí', '// implementar lógica más tarde', 'TODO', o dejar funciones a medias. El juego DEBE ser 100% interactivo y jugable desde el primer segundo (con eventos táctiles y de ratón, cuadrícula dinámica o cartas/elementos interactivos, validación de aciertos y errores, cronómetro, puntuación y modal o mensaje de felicitación al completar).
2. FORMATO DE ENTREGA: Entrega ÚNICAMENTE el archivo HTML completo y autocontenido dentro de un solo bloque de código (\`\`\`html ... \`\`\`), sin texto conversacional previo ni explicaciones posteriores.`;

// "Solo el juego": reemplaza la fase de lectura y taller (sin tocar los requisitos técnicos que siguen)
// y la regla pedagógica que habla de ellos.
// Formatos con fases propias: no admiten "Solo el juego" (la lista debe coincidir con server.js).
const FORMATOS_ESTRUCTURA_PROPIA = ["piano-interactivo", "lectoescritura-adaptada", "lectoescritura-desde-cero"];

function ajustarModoSegunFormato(activityId) {
  if (!dom.modoSelect) return;
  const propia = FORMATOS_ESTRUCTURA_PROPIA.includes(activityId);
  const opt = dom.modoSelect.querySelector('option[value="juego"]');
  if (opt) opt.disabled = propia;
  if (propia) dom.modoSelect.value = "completo";
  const nota = document.getElementById("modo-nota");
  if (nota) nota.hidden = !propia;
  // Estos formatos no llevan preguntas: no se elige cantidad ni dificultad
  ["cantidad-select", "dificultad-select"].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = propia; });
}

function textoArmando() {
  const solo = typeof dom !== "undefined" && dom.modoSelect && dom.modoSelect.value === "juego";
  return solo ? "Estamos armando el juego." : "Estamos armando el juego, la lectura y el taller.";
}

function quitarLecturaYTaller(prompt) {
  const ini = prompt.indexOf("FASE 3: LECTURA TEÓRICA");
  const fin = prompt.indexOf("REQUISITO TÉCNICO CRÍTICO 1");
  let p = prompt;
  if (ini !== -1 && fin > ini) {
    p = prompt.slice(0, ini) + `SOLO EL JUEGO: genera únicamente el juego interactivo, dentro de <main><section id="zona-juego">. NO incluyas artículo de lectura, taller de repaso ni ninguna sección "zona-lectura".\n\n` + prompt.slice(fin);
  }
  const reg = p.indexOf("REGLA PEDAGÓGICA CENTRAL");
  if (reg !== -1) p = p.slice(0, reg).trimEnd();
  return p;
}

function reglaPedagogica({ topic, grade, keywords }) {
  return `

REGLA PEDAGÓGICA CENTRAL: EL JUEGO ACTIVA SABERES PREVIOS (OBLIGATORIA, PRIORIDAD MÁXIMA)
El recurso tiene dos momentos con propósitos distintos:
1. EL JUEGO (zona-juego) va PRIMERO y sirve para ACTIVAR LOS SABERES PREVIOS: lo que el estudiante de ${grade} YA SABE por su vida diaria o por grados anteriores y que necesita para entender el tema nuevo "${topic}".
   - El juego usa SOLO palabras, ideas y situaciones que el estudiante ya conoce: ${keywords}.
   - ESTÁ PROHIBIDO que el juego use, muestre o pregunte los términos técnicos, definiciones o conceptos NUEVOS del tema "${topic}". Esos se aprenden después, en la lectura y el taller. Ejemplo: si el tema es "la célula", el juego NO usa "mitocondria" ni "membrana"; usa saberes previos como "ladrillo", "casa", "fábrica", "piel", "energía", "comida".
   - El título y la instrucción del juego no adelantan el vocabulario nuevo.
2. LA LECTURA (zona-lectura) empieza con un apartado "Lo que ya sabes" que retoma 3 o 4 saberes previos del juego y los conecta con el tema nuevo. Desde ahí presenta y explica los conceptos nuevos de "${topic}".
3. EL TALLER trabaja los conceptos nuevos de la lectura.

ADAPTACIÓN A LA EDAD (${grade}):
- Transición a 3°: frases muy cortas, palabras de uso diario, instrucciones de una sola acción, botones y letras grandes (mínimo 20px en celular), poca lectura en el juego, sin cronómetro que presione (si hay tiempo, que sea solo informativo).
- 4° a 7°: frases cortas, retos graduales, ejemplos cercanos (casa, barrio, colegio, naturaleza de Colombia).
- 8° a 11°: lenguaje más preciso y retos de análisis, sin infantilizar.
- Español de Colombia, trato de "tú", sin anglicismos innecesarios.

SISTEMA DE PUNTOS (IGUAL EN TODOS LOS JUEGOS):
- Marcador siempre visible: puntos, aciertos/total y progreso.
- Cada acierto suma puntos; un error NO resta por debajo de 0 y muestra una pista amable (nunca mensajes que humillen).
- Al terminar: de 1 a 5 estrellas según el porcentaje de aciertos, mensaje de felicitación acorde a la edad y botón "Jugar de nuevo" que reinicia todo (puntos, tiempo y tablero) sin recargar la página.
- El juego debe poder terminarse: nunca quedar atascado, sin elementos imposibles de alcanzar.

DISEÑO QUE NO PAREZCA HECHO CON IA:
- PROHIBIDO: degradados morados o violetas, brillos o "glow", emojis usados como iconos, texto con degradado, etiquetas en mayúsculas con letras espaciadas, sombras exageradas, elementos que palpitan sin razón.
- Usa una paleta sobria y coherente (por ejemplo azul marino #0A2540, azul #0088CC, verde #68B92E, naranja #F59E0B), fondos claros, buen contraste, espaciados consistentes y botones grandes y claros.
- Íconos solo en SVG simples dibujados a mano en el código, del mismo estilo en todo el recurso.`;
}

// Salvaguardas de los formatos nuevos (23 a 32): evitan que el juego se rompa con toques repetidos o al terminar.
const SALVAGUARDAS_JUEGO = `
- Estado robusto: mientras se muestra la retroalimentación, una animación o el mensaje final, bloquea la interacción (botones con disabled o una variable de estado) para evitar dobles toques. Antes de leer un elemento de un arreglo comprueba que el índice exista; al terminar el juego detén los cronómetros e ignora los toques sobre el tablero hasta "Jugar de nuevo".`;

const ACTIVITIES = [
  {
    id: "sopa-de-letras",
    number: 1,
    title: "Sopa de letras",
    category: "palabras",
    badge: "Vocabulario",
    icon: "grid",
    description: "Los estudiantes buscan 10 palabras del tema en horizontal, vertical y diagonal, y las van tachando.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Encuentra las 10 palabras sobre el tema buscando en horizontal, vertical y diagonal.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Encuentra las 10 palabras sobre el tema"}]

PALABRAS CLAVE (Exactamente 10):
${keywords}

Actúa como un desarrollador frontend senior y genera un archivo único e interactivo en formato .html (HTML5, CSS3, JS).

FASE 1 y 2: REQUISITOS TÉCNICOS Y FUNCIONALES:
Construcción y Lógica Dinámica (CERO BUGS):
- Toma las 10 palabras y normalízalas (mayúsculas, sin tildes).
- CRÍTICO: Usa un grid amplio (mínimo 15x15). El algoritmo de posicionamiento DEBE usar un ciclo exhaustivo para garantizar matemáticamente que LAS 10 PALABRAS SE COLOQUEN EXITOSAMENTE. Si el algoritmo falla en acomodar una palabra, debe reintentar. NINGUNA palabra puede quedar fuera.
- Rellena espacios con letras aleatorias.
Diseño Mobile-First y Responsivo:
- Usa CSS Grid con 'aspect-ratio: 1' en las celdas para que siempre sean cuadradas sin importar la pantalla.
- Texto fluido usando 'clamp()'. 
Interacción Táctil y Arrastre:
- Selección continua fluida mediante pointerdown, pointermove (usando document.elementFromPoint) y pointerup.
- Validar trazo en línea recta. 
Interfaz y Marcadores:
- Encabezado con: Título, Instrucción, Cronómetro y Contador. Sistema de Calificación (1 a 5).${COMMON_PHASE_3}`
  },
  {
    id: "crucigrama",
    number: 2,
    title: "Crucigrama",
    category: "palabras",
    badge: "Definiciones",
    icon: "crossword",
    description: "Los estudiantes leen pistas horizontales y verticales y escriben las respuestas en las casillas.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Lee las pistas y completa el crucigrama tocando las casillas para escribir.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee las pistas y completa el crucigrama tocando las casillas para escribir."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define exactamente 10 palabras relevantes y redacta 10 pistas educativas claras.

FASE 2: DESARROLLO DEL INTERACTIVO (ALGORITMO Y DISEÑO ESTRICTO DE CRUCIGRAMA)
- LÓGICA CRÍTICA DE GENERACIÓN: Es un crucigrama clásico. ESTÁ ESTRICTAMENTE PROHIBIDO colocar palabras en diagonal. Las palabras SOLO pueden ir en horizontal (izquierda a derecha) o vertical (arriba a abajo), y DEBEN cruzarse matemáticamente compartiendo letras comunes.
- ARMADO DE LA CUADRÍCULA (OBLIGATORIO): copia TAL CUAL, sin cambiar ni resumir nada, la función armarCrucigrama que está al final de este apartado. NO escribas coordenadas a mano ni calcules tú el tamaño de la matriz. Llámala una sola vez con tus 10 pares: const juego = armarCrucigrama([{ palabra: "...", pista: "..." }, ...]). Las palabras deben ser de una sola palabra y compartir letras entre sí.
- Usa SOLO lo que devuelve: juego.filas, juego.columnas, juego.celdas[fila][col] (null = casilla vacía; si no, { letra, numero }, donde numero es null cuando no empieza ninguna palabra) y juego.palabras (cada una { palabra, pista, fila, col, dir: "H" o "V", numero }). Las pistas, el total de aciertos y la condición de victoria salen de juego.palabras (NO de tu lista original). Muestra el número de cada pista con p.numero.
- La cuadrícula CSS usa repeat(juego.columnas, minmax(0, 1fr)) con width: 100%, gap de 2px como máximo y celdas con aspect-ratio: 1, width: 100% y min-width: 0; recorre todas las filas y columnas. PROHIBIDO dar a las celdas un tamaño fijo en px o con una variable como --cell-size: la cuadrícula completa debe caber a lo ancho en un celular de 360px, sin desplazamiento horizontal.

- ESCRITURA Y VICTORIA (OBLIGATORIO): copia TAL CUAL también conectarCrucigrama. Tú solo pintas la cuadrícula y las pistas; guarda cada <input> en casillas[fila][col] (arreglo 2D) y llama una vez: const control = conectarCrucigrama(juego, casillas, { palabraActiva(p, inputs), palabraResuelta(p, inputs), palabraPendiente(p, inputs), progreso(aciertos, total), victoria() }). Esas funciones solo cambian colores, tachan la pista, actualizan el marcador y muestran el mensaje final. NO agregues tus propios eventos focus, click, input, keydown ni keyup a las casillas y NO llames focus() en ninguna otra parte: al tocar una pista usa control.enfocar(p) y en Jugar de nuevo usa control.reiniciar() y quita los colores. La victoria aparece sola al acertar la última palabra, sin botón de comprobar.

=== CÓDIGO OBLIGATORIO (cópialo dentro de tu <script>) ===
function armarCrucigrama(lista) {
  function limpiar(t) {
    return String(t).toUpperCase().normalize("NFC").replace(/Ñ/g, "1").normalize("NFD").replace(/[^A-Z1]/g, "").replace(/1/g, "Ñ");
  }
  var base = lista.map(function (x) { return { palabra: limpiar(x.palabra), pista: x.pista }; })
    .filter(function (x) { return x.palabra.length > 1; })
    .sort(function (a, b) { return b.palabra.length - a.palabra.length; });

  function intentar(orden) {
    var mapa = {}, puestas = [];
    function ver(f, c) { return mapa[f + "," + c]; }
    function cruces(p, f, c, d) {
      var df = d === "V" ? 1 : 0, dc = d === "H" ? 1 : 0, n = 0;
      if (ver(f - df, c - dc) || ver(f + df * p.length, c + dc * p.length)) return -1;
      for (var k = 0; k < p.length; k++) {
        var y = f + df * k, x = c + dc * k, celda = ver(y, x);
        if (celda) {
          if (celda.letra !== p[k] || celda[d]) return -1;
          n++;
        } else if (ver(y - dc, x - df) || ver(y + dc, x + df)) return -1;
      }
      return n;
    }
    function poner(item, f, c, d) {
      for (var k = 0; k < item.palabra.length; k++) {
        var clave = (f + (d === "V" ? k : 0)) + "," + (c + (d === "H" ? k : 0));
        mapa[clave] = mapa[clave] || { letra: item.palabra[k] };
        mapa[clave][d] = true;
      }
      puestas.push({ palabra: item.palabra, pista: item.pista, fila: f, col: c, dir: d });
    }
    var pendientes = orden.slice(), avanzo = true;
    if (pendientes.length) poner(pendientes.shift(), 0, 0, "H");
    while (avanzo) {
      avanzo = false;
      for (var i = 0; i < pendientes.length; i++) {
        var p = pendientes[i].palabra, opciones = [];
        Object.keys(mapa).forEach(function (clave) {
          var yx = clave.split(",").map(Number);
          for (var k = 0; k < p.length; k++) {
            if (p[k] !== mapa[clave].letra) continue;
            ["H", "V"].forEach(function (d) {
              var f = yx[0] - (d === "V" ? k : 0), c = yx[1] - (d === "H" ? k : 0);
              var n = cruces(p, f, c, d);
              if (n > 0) opciones.push({ f: f, c: c, d: d, n: n + Math.random() });
            });
          }
        });
        if (opciones.length) {
          opciones.sort(function (a, b) { return b.n - a.n; });
          poner(pendientes.splice(i, 1)[0], opciones[0].f, opciones[0].c, opciones[0].d);
          avanzo = true;
          i--;
        }
      }
    }
    // Los límites salen de TODAS las letras de TODAS las palabras, en las dos direcciones.
    var puntos = Object.keys(mapa).map(function (k) { return k.split(",").map(Number); });
    var fs = puntos.map(function (p) { return p[0]; }), cs = puntos.map(function (p) { return p[1]; });
    var minF = Math.min.apply(null, fs), minC = Math.min.apply(null, cs);
    return { puestas: puestas, mapa: mapa, minF: minF, minC: minC,
      filas: Math.max.apply(null, fs) - minF + 1, columnas: Math.max.apply(null, cs) - minC + 1 };
  }

  // Varios intentos: gana el que coloca más palabras y, entre iguales, el menos ancho.
  function nota(r) { return r.puestas.length * 10000 - Math.max(r.columnas, r.filas) * 10 - r.columnas; }
  var mejor = intentar(base);
  for (var t = 0; t < 150; t++) {
    var orden = base.slice();
    for (var i = orden.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), aux = orden[i];
      orden[i] = orden[j]; orden[j] = aux;
    }
    var r = intentar(orden);
    if (nota(r) > nota(mejor)) mejor = r;
  }

  var celdas = [];
  for (var f = 0; f < mejor.filas; f++) {
    celdas.push([]);
    for (var c = 0; c < mejor.columnas; c++) {
      var celda = mejor.mapa[(f + mejor.minF) + "," + (c + mejor.minC)];
      celdas[f].push(celda ? { letra: celda.letra, numero: null } : null);
    }
  }
  var palabras = mejor.puestas.map(function (w) {
    return { palabra: w.palabra, pista: w.pista, fila: w.fila - mejor.minF, col: w.col - mejor.minC, dir: w.dir };
  }).sort(function (a, b) { return a.fila - b.fila || a.col - b.col; });
  var numero = 0;
  palabras.forEach(function (w) {
    var inicio = celdas[w.fila][w.col];
    if (!inicio.numero) inicio.numero = ++numero;
    w.numero = inicio.numero;
  });
  return { filas: mejor.filas, columnas: mejor.columnas, celdas: celdas, palabras: palabras };
}

function conectarCrucigrama(juego, casillas, avisos) {
  var activa = null, resueltas = {}, ganado = false;
  function celdasDe(p) {
    var lista = [];
    for (var k = 0; k < p.palabra.length; k++) lista.push(casillas[p.fila + (p.dir === "V" ? k : 0)][p.col + (p.dir === "H" ? k : 0)]);
    return lista;
  }
  function palabrasDe(input) { return juego.palabras.filter(function (p) { return celdasDe(p).indexOf(input) !== -1; }); }
  function activar(p) {
    activa = p;
    if (avisos.palabraActiva) avisos.palabraActiva(p, celdasDe(p));
  }
  function limpiar(t) {
    return String(t).toUpperCase().normalize("NFC").replace(/Ñ/g, "1").normalize("NFD").replace(/[^A-Z1]/g, "").replace(/1/g, "Ñ");
  }
  function revisar() {
    var total = 0;
    juego.palabras.forEach(function (p, i) {
      var celdas = celdasDe(p);
      var escrito = celdas.map(function (x) { return x.value; }).join("");
      var bien = escrito === p.palabra;
      if (bien && !resueltas[i] && avisos.palabraResuelta) avisos.palabraResuelta(p, celdas);
      if (!bien && resueltas[i] && avisos.palabraPendiente) avisos.palabraPendiente(p, celdas);
      resueltas[i] = bien;
      if (bien) total++;
    });
    if (avisos.progreso) avisos.progreso(total, juego.palabras.length);
    if (total === juego.palabras.length && !ganado) {
      ganado = true;
      if (avisos.victoria) avisos.victoria();
    }
  }
  juego.celdas.forEach(function (fila, f) {
    fila.forEach(function (celda, c) {
      if (!celda) return;
      var input = casillas[f][c];
      input.removeAttribute("maxlength");
      // Al entrar a una casilla solo se resalta: aquí nunca se llama a focus().
      input.addEventListener("focus", function () {
        var mias = palabrasDe(input);
        activar(mias.indexOf(activa) !== -1 ? activa : mias[0]);
        input.select();
      });
      // Tocar otra vez la casilla de un cruce cambia entre horizontal y vertical.
      input.addEventListener("pointerdown", function () {
        var mias = palabrasDe(input);
        if (document.activeElement === input && mias.length > 1) activar(mias[(mias.indexOf(activa) + 1) % mias.length]);
      });
      input.addEventListener("input", function () {
        input.value = limpiar(input.value).slice(-1);
        if (input.value && activa) {
          var celdas = celdasDe(activa), siguiente = celdas[celdas.indexOf(input) + 1];
          if (siguiente) siguiente.focus();
          else input.select();
        }
        revisar();
      });
      input.addEventListener("keydown", function (e) {
        if (e.key !== "Backspace" || input.value || !activa) return;
        var celdas = celdasDe(activa), anterior = celdas[celdas.indexOf(input) - 1];
        if (!anterior) return;
        e.preventDefault();
        anterior.value = "";
        anterior.focus();
        revisar();
      });
    });
  });
  // La cuadrícula se ajusta al ancho del celular: ningún contenedor puede ensancharse por culpa de ella.
  juego.celdas.forEach(function (fila, f) {
    fila.forEach(function (celda, c) {
      if (!celda) return;
      for (var nodo = casillas[f][c]; nodo && nodo !== document.body; nodo = nodo.parentElement) nodo.style.minWidth = "0";
    });
  });
  return {
    enfocar: function (p) { activar(p); celdasDe(p)[0].focus(); activar(p); },
    reiniciar: function () {
      juego.celdas.forEach(function (fila, f) { fila.forEach(function (celda, c) { if (celda) casillas[f][c].value = ""; }); });
      ganado = false;
      revisar();
    }
  };
}
=== FIN DEL CÓDIGO ===
- ESTÉTICA DE LA CUADRÍCULA: Usa CSS Grid. IMPORTANTE: Las celdas de la matriz que NO contienen letras deben ser 100% INVISIBLES (background: transparent; border: none; box-shadow: none). SOLO las celdas válidas (que forman parte de una palabra) deben tener fondo blanco, borde oscuro, 'aspect-ratio: 1' y la numeración en la esquina superior izquierda.
- Diseño Mobile-First: Gestionar entradas para evitar el zoom automático en celulares (font-size: 16px).
- Interacción: Tocar una casilla resalta la palabra activa. Auto-avance de foco al escribir. Aceptar solo mayúsculas.
- Sección inferior: Pistas separadas en Horizontales y Verticales. Tachar pista al acertar toda la palabra. Modal de victoria.${COMMON_PHASE_3}`
  },
  {
    id: "emparejar",
    number: 3,
    title: "Emparejar columnas",
    category: "clasificacion",
    badge: "Asociación",
    icon: "columns",
    description: "Los estudiantes unen cada concepto con su definición: tocan uno a la izquierda y luego su pareja a la derecha.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Toca un concepto en la columna izquierda y luego su definición correspondiente en la derecha.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca un concepto en la columna izquierda y luego su definición correspondiente en la derecha para emparejarlos."}]
${keywords ? `CONCEPTOS SUGERIDOS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define exactamente 8 a 10 conceptos clave y redacta sus definiciones precisas y pedagógicas.

FASE 2: DESARROLLO DEL INTERACTIVO (JUEGO DE EMPAREJAR COLUMNAS)
- Renderiza Columna A (Conceptos) y Columna B (Definiciones). Mezcla el orden de forma independiente.
- Diseño UI Perfecto: En móviles, usar grid de 2 columnas donde los textos encajen sin desbordarse.
- Mecánica de Selección: Tocar tarjeta A, luego B.
- Validación: Correcto (verde, deshabilitan). Incorrecto (rojo, shake, deseleccionan).
- Encabezado: Cronómetro y Contador. Calificación (1 a 5).${COMMON_PHASE_3}`
  },
  {
    id: "concentrese",
    number: 4,
    title: "Concéntrese (memoria)",
    category: "clasificacion",
    badge: "Memoria",
    icon: "cards",
    description: "Los estudiantes voltean 20 cartas y buscan las parejas de conceptos.",
    gradeRecommended: "Todos los niveles",
    suggestedInstructions: "Toca las cartas para voltearlas y encuentra los pares correspondientes.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca las cartas para voltearlas y encuentra los pares de conceptos idénticos."}]
${keywords ? `CONCEPTOS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y diseñador instruccional.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define exactamente 10 conceptos clave del tema. Para cada concepto se crea una pareja de cartas con el concepto (mazo total de 20 cartas: 10 parejas).

FASE 2: DESARROLLO DEL INTERACTIVO
- Crea un arreglo con las 10 parejas (20 cartas) y mézclalas aleatoriamente.
- Animación fluida de volteo (flip 3D).
- Validación de Parejas: Si coinciden, acierto inmediato (verde, se bloquean). Si no, error (se voltean boca abajo tras 1s).
- Panel Superior: Cronómetro, intentos y calificación (1 a 5).${COMMON_PHASE_3}`
  },
  {
    id: "laberinto-decisiones",
    number: 5,
    title: "Laberinto de decisiones",
    category: "aventura",
    badge: "Pensamiento crítico",
    icon: "branch",
    description: "Los estudiantes leen una historia y deciden qué hacer en cada escena. Cada decisión los lleva a un final distinto.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Lee atentamente cada situación y elige la mejor decisión para avanzar.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA O ESCENARIO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee atentamente cada situación y elige la mejor decisión para avanzar."}]

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Crea una historia interactiva con al menos 8 nodos (1 inicio, intermedios de 2-3 opciones, y al menos 3 finales).

FASE 2: DESARROLLO DEL INTERACTIVO
- Estructura JSON (id, texto, target_id, puntos) y renderizado dinámico.
- Tarjeta central clara, botones de decisión amplios y táctiles.
- Conecta los botones de decisión con addEventListener (nunca pongas el destino dentro de un atributo onclick). Comprueba que todos los destinos existan, incluido el botón que lleva a la pantalla final.\n- Pantallas Finales: Exitoso o Aprendizaje/Fracaso con nota de 1.0 a 5.0 y botón reiniciar.${COMMON_PHASE_3}`
  },
  {
    id: "tap-and-sort",
    number: 6,
    title: "Clasificar en grupos",
    category: "clasificacion",
    badge: "Clasificación",
    icon: "boxes",
    description: "Los estudiantes tocan cada elemento y luego el grupo al que pertenece. No hay que arrastrar nada.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Toca un elemento de la lista central y luego toca el contenedor correcto.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA PRINCIPAL: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca un elemento de la lista central y luego toca el contenedor correcto."}]
${keywords ? `ELEMENTOS O CATEGORÍAS: [${keywords}]` : ""}

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 12 a 15 conceptos distribuidos equitativamente entre categorías.

FASE 2: DESARROLLO DEL INTERACTIVO
- CERO Drag & Drop: Toca elemento -> Toca contenedor de Categoría.
- Validación Inmediata: Correcto (desaparece, suma punto). Incorrecto (shake, rojo).
- Sistema de Calificación (1 a 5) basado en errores.${COMMON_PHASE_3}`
  },
  {
    id: "escape-room",
    number: 7,
    title: "Escape room",
    category: "aventura",
    badge: "Reto",
    icon: "lock",
    description: "Los estudiantes resuelven acertijos en 4 salas y escriben el código de cada una para poder salir.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Resuelve los acertijos para obtener el código numérico y escapar.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Resuelve los acertijos para obtener el código numérico y escapar."}]

Actúa como Desarrollador Frontend Senior.

FASE 1: CONTENIDO EDUCATIVO
Genera 4 salas secuenciales sobre el tema. Cada sala tiene una historia de máximo 2 frases y 3 preguntas cortas y claras. Cada pregunta tiene 3 opciones numeradas 1, 2 y 3, de las cuales solo una es correcta. El código de la sala son los números de las 3 opciones correctas, en orden (3 dígitos).
Ejemplo del estilo (de otro tema, no lo copies):
"Candado 1. ¿Qué le pasa al agua cuando hierve? 1) Se congela 2) Se vuelve vapor 3) Se vuelve sólida"
"Candado 2. ¿De dónde sale la lluvia? 1) De las nubes 2) De las piedras 3) Del viento"
"Candado 3. ¿Qué es el hielo? 1) Agua gaseosa 2) Agua líquida 3) Agua sólida"  → código 213
Reglas del contenido:
- La posición de la respuesta correcta cambia de una pregunta a otra.
- Nada de contar letras, dar valores a las letras ni sumas resueltas. Nada de anotaciones tuyas dentro del texto.
- La pantalla nunca muestra el código ni dice cuál opción es la correcta antes de acertar.

FASE 2: REQUISITOS TÉCNICOS
- Cada sala es UNA sola pantalla: las 3 preguntas se ven JUNTAS y debajo está un único teclado; el estudiante escribe los 3 dígitos y pulsa OK una vez para pasar de sala.
- Estructura: las 3 preguntas de la sala (cada opción muestra su número y las opciones no son botones), Display (_ _ _) y Teclado Keypad (0-9). PROHIBIDO usar inputs nativos.
- Define las salas en un arreglo de JavaScript: en cada pregunta las opciones van SIN número y con la correcta marcada. Al iniciar, el código del juego DEBE barajar las opciones de cada pregunta (Math.random), numerarlas 1, 2 y 3 en ese orden y calcular el código de la sala con la posición donde quedó la correcta.
- Validación: Éxito (Siguiente sala). Fallo (Shake, limpia display y da una pista que no revele números). Calificación 1.0 a 5.0.${COMMON_PHASE_3}`
  },
  {
    id: "completar-parrafo",
    number: 8,
    title: "Completar el párrafo",
    category: "palabras",
    badge: "Comprensión lectora",
    icon: "text",
    description: "Los estudiantes completan un párrafo con palabras de un banco que trae algunas trampas.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Toca una palabra del banco inferior y luego toca el espacio vacío en el texto.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL TEXTO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca una palabra del banco inferior y luego toca el espacio vacío en el texto."}]
${keywords ? `PALABRAS CLAVE: [${keywords}]` : ""}

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Redacta un párrafo educativo. Extrae 5 a 8 palabras clave. Crea banco con las claves + 3 distractoras.

FASE 2: DESARROLLO DEL INTERACTIVO
- Mecánica Táctil: Toca palabra (Activa) -> Toca hueco (Se inserta). Toca hueco lleno -> Regresa al banco.
- Validación automática y sistema de calificación de 1.0 a 5.0.${COMMON_PHASE_3}`
  },
  {
    id: "anagrama",
    number: 9,
    title: "Anagrama (ordenar letras)",
    category: "palabras",
    badge: "Ortografía",
    icon: "shuffle",
    description: "Los estudiantes leen una pista y ordenan las letras para formar la palabra. Son 10 niveles.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Lee la pista y toca las letras en el orden correcto.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee la pista y toca las letras en el orden correcto."}]
${keywords ? `PALABRAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define EXACTAMENTE 10 palabras clave (sin espacios) y redacta 10 pistas cortas.

FASE 2: DESARROLLO DEL INTERACTIVO
- Mecánica Tap: Tocar letra abajo -> salta a casilla vacía arriba. Tocar arriba -> regresa abajo.
- Validación automática al completar la palabra. Nota 1.0 a 5.0.${COMMON_PHASE_3}`
  },
  {
    id: "ordenar-secuencia",
    number: 10,
    title: "Ordenar los pasos",
    category: "clasificacion",
    badge: "Procesos y orden",
    icon: "list-ordered",
    description: "Los estudiantes ponen en orden los pasos de un proceso o los hechos de una historia con botones de subir y bajar.",
    gradeRecommended: "Todos los niveles",
    suggestedInstructions: "Usa las flechas para organizar los pasos en orden cronológico o lógico.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `PROCESO O SECUENCIA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Usa las flechas para organizar los pasos en orden cronológico."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define el proceso en EXACTAMENTE 6 a 8 pasos cronológicos desordenados.

FASE 2: DESARROLLO DEL INTERACTIVO
- Lista vertical con botones amplios de Subir/Bajar.
- Validación automática en tiempo real tras cada movimiento.${COMMON_PHASE_3}`
  },
  {
    id: "etiquetar-diagrama",
    number: 11,
    title: "Etiquetar un dibujo",
    category: "diagramas",
    badge: "Ubicación",
    icon: "map-pin",
    description: "Los estudiantes tocan cada punto marcado en un dibujo del tema y eligen su nombre.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Toca los puntos parpadeantes en el diagrama y selecciona la etiqueta correcta.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL DIAGRAMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca los puntos parpadeantes en el diagrama y selecciona la etiqueta correcta."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 6 a 8 partes. Crea banco de etiquetas (+4 distractoras).

FASE 2: DESARROLLO DEL INTERACTIVO
- SVG inline en HTML esquemático. Hotspots interactivos sobre el SVG.
- Toca hotspot -> Toca etiqueta inferior para asignar.${COMMON_PHASE_3}`
  },
  {
    id: "tarjetas-swipe",
    number: 12,
    title: "Verdadero o falso con tarjetas",
    category: "arcade",
    badge: "Mitos y verdades",
    icon: "swipe",
    description: "Los estudiantes deslizan cada tarjeta a la derecha si es verdadera o a la izquierda si es falsa, y leen por qué.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Desliza a la derecha si es verdadero, o a la izquierda si es falso.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DE LAS AFIRMACIONES: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Desliza a la derecha si es verdadero, o a la izquierda si es falso."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 8 a 12 afirmaciones con justificación.

FASE 2: DESARROLLO DEL INTERACTIVO
- Lógica de mazo con botones masivos inferiores (Cruz / Check). Toast de justificación al responder.
- Salvaguardas obligatorias: guarda el índice de la tarjeta actual y, antes de leer sus datos (respuesta, justificación, texto), comprueba que exista (indice < mazo.length); si no existe, no hagas nada. Cada tarjeta se responde una sola vez (marca la tarjeta como respondida y bloquea Cruz/Check y el deslizamiento mientras se muestra la justificación). Al agotarse la baraja muestra el mensaje final, deshabilita Cruz/Check, ignora cualquier toque o deslizamiento posterior y solo el botón "Jugar de nuevo" reinicia el índice y el puntaje. Nunca llames funciones de la tarjeta si la baraja está vacía.${COMMON_PHASE_3}`
  },
  {
    id: "mision-rescate",
    number: 13,
    title: "Misión rescate (ahorcado)",
    category: "palabras",
    badge: "Vocabulario",
    icon: "shield",
    description: "Como el ahorcado, pero amable: los estudiantes adivinan la palabra antes de que el escudo se quede sin energía.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Lee la pista y usa el teclado virtual para adivinar la palabra antes de que se agote la energía.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL VOCABULARIO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee la pista y usa el teclado virtual para adivinar la palabra."}]
${keywords ? `PALABRAS CLAVE: [${keywords}]` : ""}

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 6 a 8 conceptos cortos con pista pedagógica.

FASE 2: DESARROLLO DEL INTERACTIVO
- Visual temático (batería o escudo perdiendo energía). Teclado QWERTY virtual adaptado a móviles.${COMMON_PHASE_3}`
  },
  {
    id: "lluvia-conceptos",
    number: 14,
    title: "Lluvia de conceptos",
    category: "arcade",
    badge: "Atención y rapidez",
    icon: "cloud-rain",
    description: "Caen palabras por la pantalla y los estudiantes tocan solo las que pertenecen a la categoría.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Toca y explota solo las palabras de la categoría indicada antes de que caigan.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `CATEGORÍA OBJETIVO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca y explota solo las palabras de la categoría indicada antes de que caigan."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 10-15 palabras correctas y 10-15 distractoras.

FASE 2: DESARROLLO DEL INTERACTIVO
- Bucle de animación y caída vertical. HUD con puntuación y vidas.${COMMON_PHASE_3}`
  },
  {
    id: "rompecabezas-frases",
    number: 15,
    title: "Rompecabezas de frases",
    category: "palabras",
    badge: "Frases y definiciones",
    icon: "puzzle",
    description: "Los estudiantes ordenan pedazos de una frase para armar una definición, una ley o una cita.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Toca los fragmentos en orden para reconstruir la definición correcta.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA O LEYES: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca los fragmentos en orden para reconstruir la definición correcta."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 3 citas/leyes largas divididas en 5-7 fragmentos.

FASE 2: DESARROLLO DEL INTERACTIVO
- Panel de casillas vacías y banco de fragmentos con interacción táctil fluida.
- Salvaguardas obligatorias: crea todos los elementos (casillas, fragmentos, botones, mensajes) antes de asignarles eventos y, antes de usar cualquier elemento obtenido con getElementById o querySelector, comprueba que no sea null. Cada fragmento se puede usar una sola vez (al colocarlo, márcalo como usado y deshabilítalo); ignora los toques sobre fragmentos ya usados o sobre casillas ocupadas y comprueba que el índice de la casilla y del fragmento existan. Al completar la frase, bloquea el tablero (ignora todos los toques) hasta pasar a la siguiente o pulsar "Jugar de nuevo"; tras la última frase muestra el mensaje final y no vuelvas a leer datos de la frase siguiente (que ya no existe).${COMMON_PHASE_3}`
  },
  {
    id: "trivia-reloj",
    number: 16,
    title: "Trivia contra reloj",
    category: "arcade",
    badge: "Velocidad",
    icon: "zap",
    description: "Los estudiantes responden cada pregunta en 15 segundos y ganan más puntos si encadenan aciertos.",
    gradeRecommended: "Todos los niveles",
    suggestedInstructions: "Elige la opción correcta antes de que se acabe el tiempo. Si aciertas seguido, ganas más puntos.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL CUESTIONARIO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Elige la opción correcta antes de que se acabe el tiempo. ¡Activa el multiplicador!"}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 8 a 10 preguntas con justificación breve.

FASE 2: DESARROLLO DEL INTERACTIVO
- Temporizador regresivo estricto (15s). Sistema de rachas (x1, x2, x3).${COMMON_PHASE_3}`
  },
  {
    id: "ruleta-saber",
    number: 17,
    title: "Ruleta del saber",
    category: "arcade",
    badge: "Categorías",
    icon: "disc",
    description: "Los estudiantes giran una ruleta y responden preguntas de la categoría que salga.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Gira la ruleta y responde para llenar los medidores de cada categoría.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA PRINCIPAL: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Gira la ruleta y responde para llenar los medidores de cada categoría."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
Define 3-4 categorías con 4-5 preguntas cada una.

FASE 2: DESARROLLO DEL INTERACTIVO
- Animación de giro con conic-gradient y modal de pregunta estilo bottom sheet.${COMMON_PHASE_3}`
  },
  {
    id: "criptograma",
    number: 18,
    title: "Criptograma",
    category: "aventura",
    badge: "Mensaje secreto",
    icon: "key",
    description: "Los estudiantes responden preguntas y cada acierto revela letras de un mensaje secreto.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Resuelve las preguntas para decodificar los símbolos y revelar el mensaje secreto.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL CRIPTOGRAMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Resuelve las preguntas para decodificar los símbolos y revelar el mensaje secreto."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
1 frase secreta corta y 3-4 preguntas de desbloqueo.

FASE 2: DESARROLLO DEL INTERACTIVO
- Asignación de runas a letras y animación flip 3D al revelar aciertos.${COMMON_PHASE_3}`
  },
  {
    id: "jeopardy",
    number: 19,
    title: "Tablero de pistas",
    category: "arcade",
    badge: "Concurso",
    icon: "table",
    description: "Un tablero de concurso con preguntas de 100, 200 y 300 puntos, organizadas por categorías.",
    gradeRecommended: "Secundaria y Media",
    suggestedInstructions: "Toca una casilla, lee la pista y selecciona la respuesta correcta.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA DEL TABLERO: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca una casilla, lee la pista y selecciona la respuesta correcta."}]

Actúa como desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
3-4 categorías con 3 pistas progresivas cada una (100, 200, 300 pts).

FASE 2: DESARROLLO DEL INTERACTIVO
- Grid fluido de casillas que se desactivan al ser respondidas.${COMMON_PHASE_3}`
  },
  {
    id: "piano-interactivo",
    number: 20,
    title: "Piano para tocar",
    category: "simuladores",
    badge: "Música",
    icon: "music",
    description: "Un piano de 2 octavas en la pantalla para explorar las notas, con una lección corta de música.",
    gradeRecommended: "Todos los niveles",
    suggestedInstructions: "Toca las teclas del piano para explorar notas, frecuencias y completar la lección musical.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `[CONFIGURACIÓN INICIAL DEL OVA - LECCIÓN DE MÚSICA CON PIANO]

TEMA DEL OVA: [${topic || "Fundamentos de la Acústica y Escalas Musicales"}]
GRADO / EDAD: [${grade || "6° a 11° Grado"}]
SIMULADOR: Piano Acústico Virtual Interactivo de 2 Octavas (Do4 a Do6) con Pentagrama y Síntesis ADSR

Actúa como un Desarrollador Web Senior y Diseñador Instruccional experto en EpC (Enseñanza para la Comprensión).
Tu misión es programar una "Estación de Aprendizaje Musical con Simulador de Piano" en un ÚNICO archivo HTML de alto nivel, 100% funcional y listo para ejecutarse sin conexión a internet.

REQUISITOS TÉCNICOS CRÍTICOS:
- 100% OFFLINE: Cero CDNs. Tipografía system-ui e iconos SVG inline.
- Piano de 2 octavas (24 teclas cromáticas, Do4 a Do6) con diseño flexbox responsivo y posicionamiento absoluto para teclas negras.
- Audio Web Audio API con síntesis avanzada (sawtooth + triangle, filtro BiquadFilterNode y envolvente ADSR) para un sonido de piano realista sin archivos externos.
- 4 Fases: Exploración, Teoría (artículo 500 palabras), Taller de 10 actividades y Bitácora con reporte imprimible (@media print).${COMMON_PHASE_3}`
  },
  {
    id: "lectoescritura-adaptada",
    number: 21,
    title: "Lectura adaptada",
    category: "lectoescritura",
    badge: "Inclusión",
    icon: "accessibility",
    description: "Lectura por sílabas de colores, una regleta para no saltarse renglones y una voz que lee el texto en voz alta.",
    gradeRecommended: "Dificultades lectoras / Primaria",
    suggestedInstructions: "Activa la regleta o la lectura por sílabas coloreadas para facilitar la comprensión lectora.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `[CONFIGURACIÓN INICIAL DEL RECURSO - DIFICULTADES DE LECTOESCRITURA Y COMPRENSIÓN]

TEMA CURRICULAR: [${topic || "Las plantas y la fotosíntesis"}]
POBLACIÓN OBJETIVO: [${grade || "Estudiantes con dificultades en decodificación, dislexia o bajo nivel de vocabulario"}]

Actúa como un Diseñador Instruccional Senior especialista en Neuroeducación y Pautas de Lectura Fácil combinado con Desarrollador Frontend Senior.
Tu misión es generar un Objeto Virtual de Aprendizaje (OVA) accesible en un ÚNICO archivo .html (HTML5, CSS3, JS).

HERRAMIENTAS INCLUIDAS EN TIEMPO REAL:
1. Selector de Lectura Silábica (alterna entre texto normal y separación por sílabas coloreadas).
2. Foco de Renglón / Regleta de lectura para evitar saltos involuntarios.
3. Lectura asistida por voz nativa (window.speechSynthesis en español).
4. Estructura en 5 Fases: Vocabulario clave, Microtarjetas de lectura con preguntas de autocomprobación, Gimnasio interactivo de habilidades, Taller escolar para el cuaderno y Reporte imprimible adaptado.${COMMON_PHASE_3}`
  },
  {
    id: "lectoescritura-desde-cero",
    number: 22,
    title: "Lectoescritura inicial",
    category: "lectoescritura",
    badge: "Primeras letras",
    icon: "book-open",
    description: "Para aprender a leer y escribir desde cero: palmas para contar sílabas, un tren de sílabas y una pizarra para trazar letras.",
    gradeRecommended: "Transición, 1°, 2° y Alfabetización",
    suggestedInstructions: "Toca las fichas para escuchar los sonidos, armar palabras y trazar en la pizarra mágica.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `[CONFIGURACIÓN INICIAL DEL OVA - LABORATORIO DE LECTOESCRITURA INICIAL DESDE CERO]

TEMA GENERADOR (CUALQUIER ÁREA): [${topic || "Los animales de la granja y la naturaleza"}]
NIVEL EDUCATIVO: [${grade || "Grado Transición, 1°, 2° o personas que aprenden a leer y escribir desde cero"}]
PROPÓSITO SUPREMO (100% ALFABETIZACIÓN INICIAL): Usar el TEMA GENERADOR para enseñar a leer y escribir DESDE CERO (sonidos, vocales, sílabas con palmas, palabras cortas con dibujos y frases de máximo 4 a 6 palabras). PROHIBIDO poner párrafos largos. Absolutamente todo debe tener botón de VOZ (🔊) y APOYO VISUAL (emojis gigantes) para autonomía total.

Actúa como Especialista en Alfabetización Inicial y Desarrollador Frontend Senior. Genera un OVA en 1 archivo HTML 100% offline.

ARQUITECTURA OBLIGATORIA:
1. Barra superior persistente: Botón de LETRA (MAYÚSCULA / minúscula), SÍLABAS EN COLOR y VOZ DE AYUDA (speechSynthesis).
2. 5 Estaciones interactivas:
   - Estación 1: Sonidos, vocales y conteo de palmas (👏) de 6 palabras clave. Juego de adivinar vocal inicial.
   - Estación 2: El Tren de las Sílabas (tocar fichas que hablan en voz alta para armar palabras).
   - Estación 3: Cuento pictográfico en 3 escenas con frases cortas y preguntas con dibujo.
   - Estación 4: Comprensión lectora inicial (leer palabra/frase y tocar dibujo correcto, verdaderos y falsos).
   - Estación 5: Escritura inicial con fichas para armar oraciones y Pizarra Mágica (<canvas>) con renglón ferrocarril azul para trazo guiado de letras punteadas + botón de impresión.
3. Taller para el cuaderno (5 retos con dibujos y letra grande para colorear y trazar).${COMMON_PHASE_3}`
  },
  {
    id: "carrera-operaciones",
    number: 23,
    title: "Carrera de operaciones",
    category: "matematicas",
    badge: "Cálculo",
    icon: "calculator",
    description: "Los estudiantes resuelven operaciones contra el cronómetro y suben de nivel a medida que aciertan.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Resuelve cada operación antes de que se acabe el tiempo y sube de nivel.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Resuelve cada operación antes de que se acabe el tiempo y sube de nivel."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y docente de matemáticas.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 3 niveles de dificultad creciente con 6 operaciones cada uno (18 en total), coherentes con el tema y el grado. Cada operación tiene una única respuesta numérica exacta (entera o decimal con máximo 2 cifras).
- Si el tema no es de cálculo, plantea operaciones sencillas con datos del tema (cantidades, medidas, fechas o porcentajes).

FASE 2: DESARROLLO DEL INTERACTIVO
- Las operaciones se generan en JavaScript a partir de los datos de la Fase 1 y se calculan en el código para que la respuesta correcta siempre coincida con lo mostrado.
- Pantalla de juego: operación grande en el centro, barra de tiempo por nivel, campo de respuesta con inputmode="decimal" (font-size mínimo 16px para evitar el zoom en celulares) y un teclado numérico propio en pantalla (botones 0-9, coma, borrar y "Comprobar") que funcione con toques y con el teclado físico (Enter comprueba).
- Acepta coma o punto como separador decimal.
- Al completar 6 operaciones se pasa al siguiente nivel; si se acaba el tiempo, el nivel continúa sin castigo y la operación cuenta como no resuelta, mostrando la respuesta correcta.
- Sin imágenes externas ni micrófono. Iconos solo en SVG en línea.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "recta-numerica",
    number: 24,
    title: "Recta numérica",
    category: "matematicas",
    badge: "Ubicar números",
    icon: "ruler",
    description: "Los estudiantes ubican números, fracciones o decimales sobre una recta, tocando o arrastrando el marcador.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Toca la recta o arrastra el marcador hasta el lugar donde va cada número.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Toca la recta o arrastra el marcador hasta el lugar donde va cada número."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y docente de matemáticas.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 10 retos de ubicación acordes al tema y al grado (números naturales, enteros negativos, fracciones o decimales). Cada reto indica el intervalo de la recta (por ejemplo de 0 a 1, de -10 a 10 o de 0 a 100), las marcas de división y el valor que se debe ubicar.

FASE 2: DESARROLLO DEL INTERACTIVO
- Dibuja la recta numérica en un <svg> con viewBox y width="100%" (nunca anchos fijos), con marcas y números de referencia en los extremos y en divisiones principales.
- El estudiante ubica el valor tocando un punto de la recta o arrastrando un marcador (pointerdown, pointermove, pointerup sobre el SVG; convierte la posición del puntero a coordenadas del SVG con getScreenCTM). El SVG lleva touch-action: none.
- Botón "Comprobar": acepta la respuesta si queda dentro de una tolerancia razonable (por ejemplo, la mitad de la división más pequeña). Si es correcta, muestra el punto exacto en verde; si no, muestra una pista ("está más a la derecha") y permite intentar de nuevo una vez antes de mostrar el lugar correcto.
- Accesible con teclado: las flechas mueven el marcador y Enter comprueba.
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "fracciones-visuales",
    number: 25,
    title: "Fracciones visuales",
    category: "matematicas",
    badge: "Fracciones",
    icon: "pie",
    description: "Los estudiantes pintan partes de círculos y barras, y unen cada dibujo con la fracción que representa.",
    gradeRecommended: "Primaria (3° a 7°)",
    suggestedInstructions: "Pinta las partes que indica la fracción y une cada dibujo con su fracción.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Pinta las partes que indica la fracción y une cada dibujo con su fracción."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y docente de matemáticas.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 6 retos de "pintar" (una fracción dada y una figura dividida en partes iguales) y 6 parejas de "unir" (figura ya pintada y su fracción), acordes al tema y al grado. Usa denominadores de 2 a 12. Si el tema no es de fracciones, usa situaciones del tema (partes de un grupo, de un recorrido o de un recipiente).

FASE 2: DESARROLLO DEL INTERACTIVO
- Todas las figuras se dibujan en <svg> generado por JavaScript: círculos divididos en sectores iguales (calcula los arcos con Math.cos y Math.sin) y barras divididas en rectángulos iguales. Cero imágenes externas.
- Parte 1, Pintar: tocar una parte la pinta o la despinta; botón "Comprobar" verifica que el número de partes pintadas corresponda a la fracción (acepta fracciones equivalentes cuando la figura tenga más partes).
- Parte 2, Unir: el estudiante toca una figura y luego la fracción correspondiente (no dependas solo de arrastrar, para que funcione en celulares); las parejas correctas quedan unidas y bloqueadas.
- Las partes del SVG llevan touch-action: none, role="button", tabindex="0" y se activan también con Enter o barra espaciadora.
- Sin micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "problemas-tienda",
    number: 26,
    title: "La tienda",
    category: "matematicas",
    badge: "Dinero y cambio",
    icon: "cart",
    description: "Los estudiantes compran productos en una tienda, suman precios y calculan el cambio que deben recibir.",
    gradeRecommended: "Primaria (1° a 5°)",
    suggestedInstructions: "Compra lo que pide cada cliente, paga y calcula el cambio correcto.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Compra lo que pide cada cliente, paga y calcula el cambio correcto."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y docente de matemáticas.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Crea una tienda con 8 a 10 productos relacionados con el tema, con precios en pesos colombianos acordes al grado (números redondos para los grados pequeños, por ejemplo múltiplos de 50 o de 100).
- Define 6 pedidos de clientes con dificultad creciente: comprar 1 producto, varios productos, varias unidades del mismo producto y pagar con un billete que deja cambio.

FASE 2: DESARROLLO DEL INTERACTIVO
- Cada producto se muestra como una tarjeta con un ícono SVG sencillo dibujado en el código o con su inicial dentro de un círculo de color. PROHIBIDO usar fotos o imágenes externas.
- Los billetes y monedas son botones dibujados con CSS o SVG (rectángulos y círculos con el valor escrito), nunca imágenes.
- Flujo: el cliente pide; el estudiante toca los productos para agregarlos a la canasta (puede quitarlos), escribe o arma con billetes y monedas el total y luego el cambio. El juego verifica cada paso y da pistas amables ("Revisa la suma de la canasta").
- Todas las cuentas se calculan en JavaScript para que siempre sean correctas. Formatea los valores con separador de miles colombiano ($ 1.500).
- Sin micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "linea-tiempo",
    number: 27,
    title: "Línea de tiempo",
    category: "clasificacion",
    badge: "Cronología",
    icon: "clock",
    description: "Los estudiantes ordenan tarjetas de hechos en una línea de tiempo según su fecha o su época.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Ubica cada tarjeta en su lugar de la línea de tiempo, del más antiguo al más reciente.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Ubica cada tarjeta en su lugar de la línea de tiempo, del más antiguo al más reciente."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 8 hechos, etapas o sucesos del tema con su fecha o época verificable y una frase corta que los describa. Si el tema no tiene fechas, usa etapas ordenables (antes, durante, después; o momentos de un desarrollo). Revisa que las fechas sean correctas.

FASE 2: DESARROLLO DEL INTERACTIVO
- Una línea de tiempo horizontal en PC y vertical en celulares (usa media queries), con 8 casillas vacías numeradas.
- Las tarjetas aparecen desordenadas. El estudiante toca una tarjeta y luego la casilla donde va (método principal, funciona en celulares); además se puede arrastrar con pointer events. Una tarjeta ubicada se puede devolver tocándola.
- Botón "Comprobar": marca en verde las tarjetas bien ubicadas y en naranja las que no; las correctas quedan fijas y al acertar se muestra la fecha.
- Sin mapas, sin imágenes externas y sin micrófono. Iconos solo en SVG en línea.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "bingo-conceptos",
    number: 28,
    title: "Bingo de conceptos",
    category: "arcade",
    badge: "Juego en grupo",
    icon: "bingo",
    description: "Cada estudiante tiene un cartón con términos del tema y el docente lee las definiciones: gana quien complete una línea.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Escucha la definición y marca en tu cartón el término que corresponde. Completa una línea para ganar.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Escucha la definición y marca en tu cartón el término que corresponde. Completa una línea para ganar."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 16 términos del tema, cada uno con una definición o pista corta y clara para el grado.

FASE 2: DESARROLLO DEL INTERACTIVO
- Dos pestañas con botones grandes: "Cartón del estudiante" y "Lista del docente".
- Cartón del estudiante: cuadrícula de 3x3 con 9 términos elegidos al azar entre los 16 (botón "Cartón nuevo" para que cada estudiante tenga uno distinto). Tocar una casilla la marca o desmarca. Al completar una fila, columna o diagonal aparece "¡Bingo!" y el botón "Revisar", que muestra la definición de cada término marcado para que el docente compruebe.
- Lista del docente: botón "Siguiente definición" que muestra una definición al azar sin repetir, en letra grande para leerla en voz alta, y el historial de definiciones ya leídas (con su término oculto que se revela al tocar "Ver respuesta").
- Modo de práctica individual: en la pestaña del estudiante también hay un botón "Jugar solo" que muestra las definiciones una a una en pantalla y valida si la casilla tocada es la correcta, con puntos y estrellas.
- Botón "Imprimir cartones" que genera 6 cartones distintos en una vista para imprimir (@media print).
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "escalera-preguntas",
    number: 29,
    title: "Escalera de preguntas",
    category: "arcade",
    badge: "Concurso",
    icon: "stairs",
    description: "Los estudiantes suben una escalera de preguntas cada vez más difíciles y cuentan con comodines de 50/50 y pista.",
    gradeRecommended: "Primaria y Secundaria",
    suggestedInstructions: "Responde para subir cada escalón. Usa tus comodines cuando los necesites.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Responde para subir cada escalón. Usa tus comodines cuando los necesites."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 10 preguntas de selección múltiple (4 opciones, una sola correcta) ordenadas de menor a mayor dificultad, cada una con una pista corta que oriente sin dar la respuesta.

FASE 2: DESARROLLO DEL INTERACTIVO
- A un lado (arriba en celulares) se ve la escalera de 10 escalones con el escalón actual resaltado.
- 3 comodines de un solo uso: "50/50" (oculta dos opciones incorrectas), "Pista" (muestra la pista) y "Cambiar pregunta" (salta a una pregunta de reserva del mismo nivel; define 2 de reserva en la Fase 1).
- Un error no hace perder todo: el estudiante baja un escalón (nunca por debajo del primero), ve la explicación de la respuesta correcta y sigue jugando. El juego termina al llegar a la cima o al responder todas las preguntas.
- Opciones como botones grandes, accesibles con teclado.
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "detective-errores",
    number: 30,
    title: "Detective de errores",
    category: "aventura",
    badge: "Pensamiento crítico",
    icon: "search",
    description: "Los estudiantes encuentran el error escondido en un texto, un cálculo o un procedimiento y explican la corrección.",
    gradeRecommended: "Primaria (4°) a Media",
    suggestedInstructions: "Lee con atención, toca la parte que tiene el error y elige la corrección.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee con atención, toca la parte que tiene el error y elige la corrección."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 8 casos del tema: textos cortos, cálculos paso a paso o procedimientos. Cada caso tiene EXACTAMENTE un error (un dato, un paso o una afirmación falsa), 3 opciones de corrección (una correcta) y una explicación breve. Asegúrate de que el resto del caso sea correcto. El error va en una posición distinta en cada caso (también en el primer o segundo fragmento) y la opción correcta no siempre es la primera.

FASE 2: DESARROLLO DEL INTERACTIVO
- Cada caso se divide en fragmentos (frases, renglones o pasos) que son botones tocables. El estudiante toca el fragmento que cree que tiene el error.
- Si acierta, aparecen las 3 opciones de corrección; si se equivoca, recibe una pista amable y puede intentar de nuevo (máximo 2 intentos antes de que se resalte el error).
- Tras elegir la corrección se muestra la explicación y el botón "Siguiente caso". Marcador de casos resueltos.
- Fragmentos accesibles con teclado (tabindex y Enter).
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "mapa-conceptual-huecos",
    number: 31,
    title: "Mapa conceptual con huecos",
    category: "diagramas",
    badge: "Relaciones",
    icon: "network",
    description: "Un mapa conceptual con cajas vacías que los estudiantes completan con los conceptos que faltan.",
    gradeRecommended: "Primaria (4°) a Media",
    suggestedInstructions: "Completa el mapa: toca un concepto y luego la caja vacía donde va.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Completa el mapa: toca un concepto y luego la caja vacía donde va."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Diseña un mapa conceptual del tema con 10 a 12 cajas organizadas en 3 o 4 niveles jerárquicos, unidas por líneas con palabras de enlace (por ejemplo "se divide en", "produce", "está formado por"). Elige 6 cajas para dejarlas vacías.

FASE 2: DESARROLLO DEL INTERACTIVO
- Dibuja el mapa en un <svg> con viewBox y width="100%": cajas como rectángulos redondeados con texto, y líneas con su palabra de enlace en el medio. Calcula las posiciones en JavaScript por niveles para que no se monten las cajas. En celulares el SVG puede desplazarse horizontalmente dentro de su contenedor sin romper la página.
- Debajo, un banco con los 6 conceptos faltantes más 2 distractores, como botones.
- Interacción: tocar un concepto del banco y luego una caja vacía (método principal); también arrastrar con pointer events. Una caja llena se puede vaciar tocándola.
- Botón "Comprobar": las cajas correctas se pintan de verde y quedan fijas; las incorrectas vuelven al banco con una pista.
- Cajas vacías accesibles con teclado (tabindex y Enter).
- Define todas las funciones que llames; no llames ninguna que no hayas escrito.
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  },
  {
    id: "argumentacion",
    number: 32,
    title: "La mejor razón",
    category: "aventura",
    badge: "Argumentación",
    icon: "scale",
    description: "Los estudiantes leen una afirmación o situación y eligen la razón mejor sustentada entre varias opciones.",
    gradeRecommended: "Primaria (5°) a Media",
    suggestedInstructions: "Lee cada situación y elige la razón que mejor la sustenta. Lee por qué las otras son más débiles.",
    buildPrompt: ({ topic, grade, keywords, instruction }) => `TEMA: [${topic}]
NIVEL EDUCATIVO: [${grade}]
INSTRUCCIÓN: [${instruction || "Lee cada situación y elige la razón que mejor la sustenta. Lee por qué las otras son más débiles."}]
${keywords ? `PALABRAS CLAVE SUGERIDAS: [${keywords}]` : ""}

Actúa como un desarrollador frontend senior y docente experto en pensamiento crítico.

FASE 1: GENERACIÓN DE CONTENIDO EDUCATIVO
- Define 8 situaciones, afirmaciones o preguntas del tema. Para cada una escribe 4 razones: 1 bien sustentada (con evidencia, dato o principio correcto) y 3 más débiles con fallas distintas (opinión sin evidencia, generalización apresurada, dato falso o razón que no tiene relación). Escribe la retroalimentación de cada razón explicando por qué es fuerte o débil. Evita temas sensibles o polémicos fuera del currículo.

FASE 2: DESARROLLO DEL INTERACTIVO
- Tarjeta con la situación arriba y las 4 razones como botones grandes en orden aleatorio.
- Al elegir, se muestra la retroalimentación de la razón elegida y la de la razón correcta; se suman puntos si acertó. Botón "Siguiente".
- Al final, un resumen con los tipos de falla que más confundió el estudiante.
- Opciones accesibles con teclado.
- Sin imágenes externas ni micrófono.${SALVAGUARDAS_JUEGO}${COMMON_PHASE_3}`
  }
];

const CATEGORIES = [
  { id: "all", name: "Todos" },
  { id: "palabras", name: "Palabras" },
  { id: "clasificacion", name: "Memoria y clasificación" },
  { id: "aventura", name: "Aventura y retos" },
  { id: "arcade", name: "Concursos y velocidad" },
  { id: "matematicas", name: "Matemáticas" },
  { id: "diagramas", name: "Dibujos y mapas" },
  { id: "simuladores", name: "Música" },
  { id: "lectoescritura", name: "Lectura, escritura e inclusión" }
].map(cat => ({ ...cat, count: cat.id === "all" ? ACTIVITIES.length : ACTIVITIES.filter(a => a.category === cat.id).length }));

// Iconos SVG 100% autocontenidos con dimensiones fijas de 20x20px para máxima estabilidad
const svgAttr = 'width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;flex-shrink:0;"';

const ICONS = {
  grid: `<svg ${svgAttr}><path d="M4 6h16M4 12h16M4 18h16M6 4v16M12 4v16M18 4v16"/></svg>`,
  crossword: `<svg ${svgAttr}><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/></svg>`,
  columns: `<svg ${svgAttr}><path d="M8 7h8m-8 5h8m-8 5h8M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"/></svg>`,
  cards: `<svg ${svgAttr}><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>`,
  branch: `<svg ${svgAttr}><path d="M8 9l4-4 4 4m0 6l-4 4-4-4"/></svg>`,
  boxes: `<svg ${svgAttr}><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>`,
  lock: `<svg ${svgAttr}><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>`,
  text: `<svg ${svgAttr}><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
  shuffle: `<svg ${svgAttr}><path d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>`,
  "list-ordered": `<svg ${svgAttr}><path d="M4 6h16M4 12h16M4 18h7"/></svg>`,
  "map-pin": `<svg ${svgAttr}><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><circle cx="12" cy="11" r="3"/></svg>`,
  swipe: `<svg ${svgAttr}><path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg>`,
  shield: `<svg ${svgAttr}><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>`,
  "cloud-rain": `<svg ${svgAttr}><path d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>`,
  puzzle: `<svg ${svgAttr}><path d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"/></svg>`,
  zap: `<svg ${svgAttr}><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`,
  disc: `<svg ${svgAttr}><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>`,
  key: `<svg ${svgAttr}><path d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>`,
  table: `<svg ${svgAttr}><path d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`,
  music: `<svg ${svgAttr}><path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>`,
  accessibility: `<svg ${svgAttr}><circle cx="12" cy="4" r="2"/><path d="M4 9h16M12 9v11m0-11l-4 7m4-7l4 7"/></svg>`,
  "book-open": `<svg ${svgAttr}><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>`,
  sparkles: `<svg ${svgAttr}><path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>`,
  download: `<svg ${svgAttr}><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>`,
  play: `<svg ${svgAttr}><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><circle cx="12" cy="12" r="9"/></svg>`,
  copy: `<svg ${svgAttr}><path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`,
  devicePhone: `<svg ${svgAttr}><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>`,
  deviceDesktop: `<svg ${svgAttr}><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>`,
  refresh: `<svg ${svgAttr}><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>`,
  openTab: `<svg ${svgAttr}><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3"/></svg>`,
  trash: `<svg ${svgAttr}><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>`,
  calculator: `<svg ${svgAttr}><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>`,
  ruler: `<svg ${svgAttr}><path d="M3 12h18M5 9v6M9 10v4M12 8v8M15 10v4M19 9v6"/></svg>`,
  pie: `<svg ${svgAttr}><circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/></svg>`,
  cart: `<svg ${svgAttr}><path d="M3 4h2l2.4 10.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>`,
  clock: `<svg ${svgAttr}><path d="M3 12h18"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7V5m6 2V5m6 2V5"/></svg>`,
  bingo: `<svg ${svgAttr}><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><circle cx="12" cy="12" r="1.5"/></svg>`,
  stairs: `<svg ${svgAttr}><path d="M3 20h5v-5h5v-5h5V5h3"/></svg>`,
  search: `<svg ${svgAttr}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`,
  network: `<svg ${svgAttr}><rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="17" width="6" height="4" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M12 7v5M6 17v-5h12v5"/></svg>`,
  scale: `<svg ${svgAttr}><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 006 0L5 7zm14 0l-3 7a3 3 0 006 0l-3-7z"/></svg>`
};

function escaparHtml(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function getIcon(name) {
  return ICONS[name] || ICONS["grid"];
}

// Módulo de persistencia local y biblioteca de actividades creadas
const STORAGE_KEY_HISTORY = "Peidagogos_activities_history";

function getSavedActivities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error al leer actividades guardadas:", e);
    return [];
  }
}

function saveActivityToHistory({ id, activityTypeId, activityTitle, topic, grade, htmlContent }) {
  try {
    const list = getSavedActivities();
    const newEntry = {
      id: id || ("act_" + Date.now()),
      activityTypeId,
      activityTitle,
      topic,
      grade,
      htmlContent,
      createdAt: new Date().toISOString()
    };

    // Agrega al inicio y guarda hasta las últimas 50 actividades
    const updated = [newEntry, ...list.filter(item => item.id !== newEntry.id)].slice(0, 50);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    return newEntry;
  } catch (e) {
    console.error("Error al guardar actividad:", e);
    return null;
  }
}

function deleteActivityFromHistory(activityId) {
  try {
    const list = getSavedActivities().filter(item => item.id !== activityId);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(list));
    return true;
  } catch (e) {
    console.error("Error al eliminar actividad:", e);
    return false;
  }
}

function downloadHtmlFile(fileName, htmlContent) {
  const blob = new Blob([adaptarAlCelular(htmlContent)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".html") ? fileName : `${fileName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Cliente de conexión con OpenRouter API para Peidagogos
const OPENROUTER_MODELS = [
  {
    id: "deepseek/deepseek-chat",
    name: "Recomendado",
    badge: "El que mejor funciona",
    description: "El que usamos por defecto."
  },
  {
    id: "google/gemini-2.0-flash-001",
    name: "Alternativo rápido",
    badge: "Más rápido",
    description: "Responde más rápido."
  },
  {
    id: "openai/gpt-4o-mini",
    name: "Alternativo 2",
    badge: "Otra opción",
    description: "Prueba este si el recomendado falla."
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    name: "Alternativo 3",
    badge: "Otra opción",
    description: "Prueba este si los demás fallan."
  }
];

const STORAGE_KEY_API_KEY = "Peidagogos_openrouter_api_key";
const STORAGE_KEY_MODEL = "Peidagogos_openrouter_model";

function getStoredApiKey() {
  return localStorage.getItem(STORAGE_KEY_API_KEY) || "";
}

function setStoredApiKey(key) {
  if (key) {
    localStorage.setItem(STORAGE_KEY_API_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_API_KEY);
  }
}

// La pestaña de modelos está escondida: siempre se usa el modelo recomendado.
function getStoredModel() {
  return OPENROUTER_MODELS[0].id;
}

function setStoredModel(modelId) {
  localStorage.setItem(STORAGE_KEY_MODEL, modelId);
}

// Extrae y normaliza el HTML limpiando bloques de markdown tipo ```html ... ```
function extractCleanHtml(rawText) {
  if (!rawText) return "";
  let clean = rawText.trim();
  
  // Si viene envuelto en markdown ```html ... ```
  const codeBlockMatch = clean.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    clean = codeBlockMatch[1].trim();
  }

  // Asegura que empiece en <!DOCTYPE html> si hay texto conversacional previo
  const doctypeIndex = clean.indexOf("<!DOCTYPE html>");
  if (doctypeIndex !== -1) {
    clean = clean.substring(doctypeIndex);
  } else {
    const htmlTagIndex = clean.indexOf("<html");
    if (htmlTagIndex !== -1) {
      clean = "<!DOCTYPE html>\n" + clean.substring(htmlTagIndex);
    }
  }

  // Corta cualquier texto conversacional posterior a </html>
  const closeHtmlIndex = clean.lastIndexOf("</html>");
  if (closeHtmlIndex !== -1) {
    clean = clean.substring(0, closeHtmlIndex + 7);
  }

  return clean;
}

// Consulta si el servidor backend (Render) tiene configurada la clave OPENROUTER_API_KEY
async function checkServerConfig() {
  try {
    const res = await fetch("/api/config");
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    // Backend no disponible (modo offline o cliente estático)
  }
  return { hasServerKey: false };
}

// Genera la actividad completa conectando primero con el servidor seguro o con OpenRouter
async function generateActivityWithOpenRouter({
  prompt,
  model = "deepseek/deepseek-chat",
  apiKey,
  onChunk,
  onStatus
}) {
  const effectiveKey = (apiKey || getStoredApiKey() || "").trim();
  // 1. Intentar primero a través del backend seguro de Render (/api/generate)
  try {
    if (onStatus) onStatus(textoArmando());
    const serverRes = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(window.peiAuth ? await window.peiAuth.cabecera() : {}) },
      body: JSON.stringify({ prompt, model, formato: state.selectedActivityId, modo: (dom.modoSelect && dom.modoSelect.value) || "completo", momento: (dom.momentoSelect && dom.momentoSelect.value) || "inicio" })
    });

    if (serverRes.ok) {
      const data = await serverRes.json();
      if (data.html) {
        if (window.peiAuth && data.cupo) window.peiAuth.mostrarCupo(data.cupo);
        if (onStatus) onStatus("¡Tu actividad está lista!");
        return data.html;
      }
    }
 else {
      let serverErrMsg = "";
      try {
        const errJson = await serverRes.json();
        serverErrMsg = errJson.error || errJson.message;
      } catch (_) {
        serverErrMsg = await serverRes.text().catch(() => "");
      }
      if (serverRes.status === 401 && window.peiAuth) window.peiAuth.sesionVencida();
      if (!effectiveKey) {
        throw new Error(serverErrMsg || `Error del servidor (${serverRes.status})`);
      }
    }
  } catch (serverErr) {
    if (!effectiveKey) {
      throw serverErr;
    }
    console.log("Servidor backend no disponible, intentando modo cliente directo...");
  }

  // 2. Modo Cliente Directo (si no hay servidor o para desarrollo local)
  // Fallback si se ejecuta en cliente directo
  if (!effectiveKey) {
    throw new Error("No pudimos conectar con Peidagogos. Recarga la página e inténtalo de nuevo.");
  }

  if (onStatus) onStatus("Peidagogos está creando tu actividad…");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${effectiveKey}`,
      "HTTP-Referer": "https://Peidagogos.app",
      "X-Title": "Peidagogos - Creador de Actividades para Maestros",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content: `Eres un desarrollador Frontend Senior y Diseñador Instruccional de clase mundial.
Tu trabajo es generar un archivo HTML único, completo y 100% funcional que integre HTML5, CSS3 y JavaScript vanilla embebidos.
REGLAS SUPREMAS:
1. No escribas NINGÚN texto conversacional de saludo ni despedida.
2. Devuelve EXCLUSIVAMENTE el código HTML dentro de un solo bloque \`\`\`html ... \`\`\` que comience con <!DOCTYPE html> y termine con </html>.
3. No uses CDNs externos ni librerías externas (cero Google Fonts, cero FontAwesome, cero frameworks externos). Todo debe funcionar 100% OFFLINE.
4. Programa todo el código JS completo, sin 'TODO' ni 'implementar más tarde'.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      stream: true
    })
  });

  if (!response.ok) {
    let errMessage = `Error ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson && errJson.error && errJson.error.message) {
        errMessage = errJson.error.message;
      }
    } catch (e) {
      // Ignorar fallo de parseo JSON de error
    }
    throw new Error(errMessage);
  }

  if (onStatus) onStatus("Generando código del juego y taller pedagógico...");

  // Procesamiento por Streaming (SSE)
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let accumulatedText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("data: ")) {
        const dataStr = trimmed.substring(6).trim();
        if (dataStr === "[DONE]") continue;

        try {
          const parsed = JSON.parse(dataStr);
          const deltaContent = parsed.choices?.[0]?.delta?.content;
          if (deltaContent) {
            accumulatedText += deltaContent;
            if (onChunk) onChunk(accumulatedText);
          }
        } catch (e) {
          // Ignorar chunks intermedios con formato no JSON
        }
      }
    }
  }

  const cleanHtml = extractCleanHtml(accumulatedText);
  if (!cleanHtml || !cleanHtml.includes("<html")) {
    throw new Error("La actividad salió incompleta. Inténtalo de nuevo.");
  }

  return cleanHtml;
}

// Función asistida para que el maestro obtenga 10 palabras clave con 1 clic
async function suggestKeywordsWithIA({ topic, grade, apiKey, model = "deepseek/deepseek-chat" }) {
  const effectiveKey = (apiKey || getStoredApiKey() || "").trim();
  // 1. Intentar primero a través del backend seguro de Render
  try {
    const serverRes = await fetch("/api/suggest-keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(window.peiAuth ? await window.peiAuth.cabecera() : {}) },
      body: JSON.stringify({ topic, grade, model })
    });

    if (serverRes.ok) {
      const data = await serverRes.json();
      if (data.keywords) return data.keywords;
    }
 else {
      let serverErrMsg = "";
      try {
        const errJson = await serverRes.json();
        serverErrMsg = errJson.error || errJson.message;
      } catch (_) {
        serverErrMsg = await serverRes.text().catch(() => "");
      }
      if (serverRes.status === 401 && window.peiAuth) window.peiAuth.sesionVencida();
      if (!effectiveKey) {
        throw new Error(serverErrMsg || `Error del servidor (${serverRes.status})`);
      }
    }
  } catch (e) {
    if (!effectiveKey) {
      throw e;
    }
    console.log("Servidor backend no disponible para sugerir palabras, intentando modo cliente...");
  }

  // 2. Modo Cliente Directo
  // Fallback a cliente directo si hay clave local
  if (!effectiveKey) {
    throw new Error("No pudimos conectar con Peidagogos. Recarga la página e inténtalo de nuevo.");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${effectiveKey}`,
      "HTTP-Referer": "https://Peidagogos.app",
      "X-Title": "Peidagogos",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      temperature: 0.5,
      messages: [
        {
          role: "system",
          content: "Eres un docente experto en saberes previos. Para el tema y grado indicados, lista exactamente 10 saberes previos: palabras o ideas cortas que el estudiante YA conoce por su vida diaria o por grados anteriores y que sirven de puente para entender el tema. NO incluyas los términos técnicos nuevos del tema. Devuelve únicamente las 10 palabras separadas por comas, sin numeración ni comentarios."
        },
        {
          role: "user",
          content: `Tema: ${topic}. Grado: ${grade}. Dame exactamente 10 saberes previos.`
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error("No pudimos sugerir los saberes previos. Inténtalo de nuevo.");
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "";
  return text.trim();
}






// Estado de la aplicación
const state = {
  currentTab: "generator", // "generator", "catalog", "library", "settings"
  selectedCategory: "all",
  selectedActivityId: "sopa-de-letras",
  currentHtmlOutput: "",
  currentActivityMetadata: null,
  isGenerating: false,
  searchQuery: "",
  serverHasKey: false,
  elapsedSeconds: 0,
  timerInterval: null
};

// Elementos DOM
const dom = {};

function cacheDom() {
  dom.navTabs = document.querySelectorAll(".nav-tab");
  dom.tabPanels = document.querySelectorAll(".tab-panel");
  
  // Generador
  dom.topicInput = document.getElementById("topic-input");
  dom.gradeSelect = document.getElementById("grade-select");
  dom.keywordsInput = document.getElementById("keywords-input");
  dom.modoSelect = document.getElementById("modo-select");
  dom.momentoSelect = document.getElementById("momento-select");
  dom.instructionInput = document.getElementById("instruction-input");
  dom.suggestKeywordsBtn = document.getElementById("suggest-keywords-btn");
  dom.generateBtn = document.getElementById("generate-btn");
  dom.activitySelectDropdown = document.getElementById("activity-select-dropdown");
  dom.activitiesGrid = document.getElementById("activities-selector-grid");
  dom.selectedActivitySummary = document.getElementById("selected-activity-summary");

  // Barra de progreso y generación
  dom.generatingModal = document.getElementById("generating-modal");
  dom.generatingElapsed = document.getElementById("generating-elapsed");
  dom.generatingEstimate = document.getElementById("generating-estimate");
  dom.generatingPhase = document.getElementById("generating-phase");
  dom.generatingPct = document.getElementById("generating-pct");
  dom.generatingText = document.getElementById("generating-text");
  dom.progressBar = document.getElementById("progress-bar");

  // Simulador / Previsualización
  dom.previewSection = document.getElementById("preview-section");
  dom.previewFrame = document.getElementById("preview-iframe");
  dom.previewWrapper = document.getElementById("preview-wrapper");
  dom.downloadBtn = document.getElementById("download-btn");
  dom.copyHtmlBtn = document.getElementById("copy-html-btn");
  dom.openNewTabBtn = document.getElementById("open-new-tab-btn");
  dom.refreshPreviewBtn = document.getElementById("refresh-preview-btn");
  dom.previewTitle = document.getElementById("preview-title");
  dom.previewSubtitle = document.getElementById("preview-subtitle");

  // Catálogo completo
  dom.catalogGrid = document.getElementById("catalog-grid");
  dom.categoryPills = document.getElementById("category-pills");
  dom.catalogSearch = document.getElementById("catalog-search");

  // Biblioteca / Historial
  dom.libraryGrid = document.getElementById("library-grid");
  dom.libraryEmpty = document.getElementById("library-empty");

  // Configuración


  dom.modelSelect = document.getElementById("model-select");
  dom.saveSettingsBtn = document.getElementById("save-settings-btn");
  dom.apiStatusPill = document.getElementById("api-status-pill");
  dom.headerApiKeyModalBtn = document.getElementById("header-api-key-btn");

  // Modal de Prompts
  dom.promptModal = document.getElementById("prompt-modal");
  dom.promptModalTitle = document.getElementById("prompt-modal-title");
  dom.promptModalCode = document.getElementById("prompt-modal-code");
  dom.promptModalCopyBtn = document.getElementById("prompt-modal-copy-btn");
  dom.promptModalCloseBtn = document.getElementById("prompt-modal-close-btn");

  // Toast
  dom.toastContainer = document.getElementById("toast-container");
}

// Inicialización de la app
function initApp() {
  try { cacheDom(); } catch(e) { console.error("Error cacheDom:", e); }
  try { initApiStatus(); } catch(e) { console.error("Error initApiStatus:", e); }
  try { renderActivitySelectors(); } catch(e) { console.error("Error renderActivitySelectors:", e); }
  try { renderCategoryPills(); } catch(e) { console.error("Error renderCategoryPills:", e); }
  try { renderCatalog(); } catch(e) { console.error("Error renderCatalog:", e); }
  try { renderModelOptions(); } catch(e) { console.error("Error renderModelOptions:", e); }
  try { renderSavedActivities(); } catch(e) { console.error("Error renderSavedActivities:", e); }
  try { attachEvents(); } catch(e) { console.error("Error attachEvents:", e); }
  try { selectActivity("sopa-de-letras"); } catch(e) { console.error("Error selectActivity:", e); }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function _unusedInit() {
  cacheDom();
  initApiStatus();
  renderActivitySelectors();
  renderCategoryPills();
  renderCatalog();
  renderModelOptions();
  renderSavedActivities();
  attachEvents();

  // Seleccionar la primera actividad por defecto
  selectActivity("sopa-de-letras");
}

async function initApiStatus() {
  const key = getStoredApiKey();


  // Consultar al servidor si tiene la clave configurada en Render
  try {
    const config = await checkServerConfig();
    state.serverHasKey = !!config.hasServerKey;
  } catch (e) {
    state.serverHasKey = true;
  }

  updateApiStatusUI();
}

function updateApiStatusUI() {
  // La pastilla "IA Conectada" ya no se muestra al docente.
  if (!dom.apiStatusPill) return;
  dom.apiStatusPill.className = "api-pill connected";
  dom.apiStatusPill.innerHTML = `<span class="pulse-dot"></span> Listo`;
  dom.apiStatusPill.title = "Peidagogos está listo";
  return;
  if (key) {
    dom.apiStatusPill.className = "api-pill connected";
    dom.apiStatusPill.innerHTML = `<span class="pulse-dot"></span> Listo`;
    dom.apiStatusPill.title = "Acceso personal guardado en este navegador";
    dom.apiKeyInput.value = key;
    if (dom.apiKeyHint) {
      dom.apiKeyHint.innerHTML = `<span style="color:#15803d; font-weight:700;">✓ Usando tu acceso personal guardado en este navegador.</span>`;
    }
  } else if (state.serverHasKey) {
    dom.apiStatusPill.className = "api-pill connected";
    dom.apiStatusPill.innerHTML = `<span class="pulse-dot"></span> Listo`;
    dom.apiStatusPill.title = "Peidagogos está listo";
    dom.apiKeyInput.value = "";
    dom.apiKeyInput.placeholder = "Peidagogos ya está listo para usar";
    if (dom.apiKeyHint) {
      dom.apiKeyHint.innerHTML = `<span style="color:#15803d; font-weight:700;">✓ Peidagogos ya está listo. No necesitas ingresar nada aquí.</span>`;
    }
  } else {
    dom.apiStatusPill.className = "api-pill disconnected";
    dom.apiStatusPill.innerHTML = `<span class="pulse-dot"></span> Configurar acceso`;
    dom.apiStatusPill.title = "Toca para configurar tu acceso";
    dom.apiKeyInput.value = "";
    dom.apiKeyInput.placeholder = "Código de acceso";
    if (dom.apiKeyHint) {
      dom.apiKeyHint.innerHTML = `Solicítala al equipo de Peidagogos.`;
    }
  }

}

function renderModelOptions() {
  const currentModel = getStoredModel();
  dom.modelSelect.innerHTML = OPENROUTER_MODELS.map(m => `
    <option value="${m.id}" ${m.id === currentModel ? "selected" : ""}>
      ${m.name}
    </option>
  `).join("");
}

function attachEvents() {
  // Navegación por pestañas
  dom.navTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      switchTab(target);
    });
  });

  // Selector desplegable de actividades
  if (dom.activitySelectDropdown) {
    dom.activitySelectDropdown.addEventListener("change", e => {
      selectActivity(e.target.value);
    });
  }

  // Juegos sugeridos según el tema y el grado (heurística local, sin IA)
  const sugBtn = document.getElementById("sugeridos-btn");
  const sugPanel = document.getElementById("sugeridos-panel");
  if (sugBtn && sugPanel) {
    sugBtn.addEventListener("click", mostrarSugeridos);
    sugPanel.addEventListener("click", e => {
      const b = e.target.closest(".sug-usar");
      if (b) usarSugerido(b.dataset.id);
    });
  }

  // Selector de actividades en el generador (si existe)
  if (dom.activitiesGrid) {
    dom.activitiesGrid.addEventListener("click", e => {
      const card = e.target.closest(".activity-card");
      if (card) {
        const id = card.dataset.id;
        selectActivity(id);
      }
    });
  }

  // Sugerir palabras clave
  dom.suggestKeywordsBtn.addEventListener("click", async () => {
    const topic = dom.topicInput.value.trim();
    const grade = dom.gradeSelect.value;
    if (!topic) {
      showToast("Escribe primero el tema de la clase.", "warning");
      dom.topicInput.focus();
      return;
    }

    const key = getStoredApiKey();

    if (false) {
      showToast("Peidagogos no está disponible por ahora. Inténtalo de nuevo en unos minutos.", "warning");
      switchTab("settings");
      return;
    }

    try {
      dom.suggestKeywordsBtn.disabled = true;
      dom.suggestKeywordsBtn.innerHTML = `
        <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
        <span>Buscando…</span>
      `;
      const keywords = await suggestKeywordsWithIA({ topic, grade, model: getStoredModel() });
      dom.keywordsInput.value = keywords;
      showToast("Listo: te sugerimos 10 saberes previos.", "success");
    } catch (err) {
      showToast(err.message || "No pudimos sugerir los saberes previos. Inténtalo de nuevo.", "error");
    } finally {
      dom.suggestKeywordsBtn.disabled = false;
      dom.suggestKeywordsBtn.innerHTML = `
        ${getIcon("zap")}
        <span>Sugerir</span>
      `;
    }
  });

  // Botón principal Generar Actividad
  dom.generateBtn.addEventListener("click", handleGenerateActivity);

  // Controles del simulador
  document.getElementById("full-screen-btn").addEventListener("click", () => dom.previewFrame.requestFullscreen?.());

  dom.downloadBtn.addEventListener("click", () => {
    if (!state.currentHtmlOutput) return;
    const topicName = (state.currentActivityMetadata?.topic || "actividad").replace(/[^a-zA-Z0-9_-]/g, "_");
    const actType = (state.currentActivityMetadata?.activityTypeId || "juego");
    const fileName = `Peidagogos_${actType}_${topicName}.html`;
    downloadHtmlFile(fileName, state.currentHtmlOutput);
    showToast("Listo, tu actividad se descargó.", "success");
  });

  dom.copyHtmlBtn.addEventListener("click", () => {
    if (!state.currentHtmlOutput) return;
    navigator.clipboard.writeText(state.currentHtmlOutput).then(() => {
      showToast("Copiaste la actividad. Puedes pegarla en un archivo .html.", "success");
    });
  });

  dom.openNewTabBtn.addEventListener("click", () => {
    if (!state.currentHtmlOutput) return;
    const newWindow = window.open();
    if (!newWindow) return;
    const marco = newWindow.document.createElement("iframe");
    marco.setAttribute("sandbox", "allow-scripts allow-modals");
    marco.srcdoc = adaptarAlCelular(state.currentHtmlOutput);
    marco.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0";
    // Sin esto el celular dibuja la pestaña como si fuera un computador: todo diminuto
    const vista = newWindow.document.createElement("meta");
    vista.name = "viewport";
    vista.content = "width=device-width, initial-scale=1";
    newWindow.document.head.appendChild(vista);
    newWindow.document.body.style.margin = "0";
    newWindow.document.body.appendChild(marco);
  });

  // Si se recargó la página estando dentro de una actividad, se olvida esa marca
  if (history.state && history.state.peiFull) history.replaceState(null, "");
  document.getElementById("open-full-area").addEventListener("click", abrirPantallaCompleta);
  // "Atrás" del celular sale de la actividad; "Adelante" vuelve a entrar
  window.addEventListener("popstate", e => {
    const estaba = dom.previewSection.classList.contains("pei-full");
    const activa = !!(e.state && e.state.peiFull) && !!state.currentHtmlOutput;
    ponerPantallaCompleta(activa);
    // El navegador devuelve el scroll de antes; se lleva a la actividad, con Descargar y Compartir a la vista
    if (estaba && !activa) requestAnimationFrame(() => requestAnimationFrame(() => dom.previewSection.scrollIntoView({ behavior: "instant" })));
  });

  dom.refreshPreviewBtn.addEventListener("click", () => {
    if (state.currentHtmlOutput) {
      loadIntoPreview(state.currentHtmlOutput);
      showToast("Juego reiniciado.", "info");
    }
  });

  // Filtros del catálogo
  dom.categoryPills.addEventListener("click", e => {
    const pill = e.target.closest(".cat-pill");
    if (pill) {
      state.selectedCategory = pill.dataset.cat;
      document.querySelectorAll(".cat-pill").forEach(p => p.classList.remove("active", "bg-blue-600", "text-white"));
      pill.classList.add("active", "bg-blue-600", "text-white");
      renderCatalog();
    }
  });

  dom.catalogSearch.addEventListener("input", e => {
    state.searchQuery = e.target.value.toLowerCase().trim();
    renderCatalog();
  });

  // Guardar configuración
  dom.saveSettingsBtn.addEventListener("click", () => {
    const model = dom.modelSelect.value;
    setStoredModel(model);
    showToast("Guardado.", "success");
  });

  // Pill del header abre configuración (ya no está en la página)
  if (dom.apiStatusPill) dom.apiStatusPill.addEventListener("click", () => switchTab("settings"));

  // Modal de prompt
  dom.promptModalCloseBtn.addEventListener("click", closePromptModal);
  dom.promptModal.addEventListener("click", e => {
    if (e.target === dom.promptModal) closePromptModal();
  });
}

function switchTab(tabName) {
  state.currentTab = tabName;
  dom.navTabs.forEach(t => {
    t.classList.toggle("active", t.dataset.tab === tabName);
  });

  dom.tabPanels.forEach(panel => {
    panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
  });

  if (tabName === "library") {
    renderSavedActivities();
  }
}

function selectActivity(activityId) {
  state.selectedActivityId = activityId;
  const act = ACTIVITIES.find(a => a.id === activityId);
  if (!act) return;
  ajustarModoSegunFormato(activityId);

  // Sincronizar el menú desplegable si cambió desde afuera
  if (dom.activitySelectDropdown && dom.activitySelectDropdown.value !== activityId) {
    dom.activitySelectDropdown.value = activityId;
  }

  // Actualizar clases de tarjetas si existen
  document.querySelectorAll(".activity-card").forEach(c => {
    c.classList.toggle("selected", c.dataset.id === activityId);
  });

  // Actualizar resumen
  dom.selectedActivitySummary.innerHTML = `
    <div class="card-icon">
      ${getIcon(act.icon)}
    </div>
    <div style="flex:1;">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
        <span class="card-badge" style="background:#eaf5e0; color:#3a6b18; padding:2px 8px; border-radius:6px; font-size:12px; margin-top:0;">${act.badge}</span>
        <span style="font-size:13px; color:var(--slate-500);">${act.gradeRecommended}</span>
      </div>
      <h4 style="font-size:18px; color:var(--primary); margin-bottom:2px;">${act.title}</h4>
      <p style="font-size:14px; color:var(--slate-600); line-height:1.45;">${act.description}</p>
    </div>
  `;

  // Autocompletar instrucción sugerida si está vacía
  if (!dom.instructionInput.value || dom.instructionInput.dataset.autoFilled === "true") {
    dom.instructionInput.value = act.suggestedInstructions || "";
    dom.instructionInput.dataset.autoFilled = "true";
  }
}

// Juegos sugeridos: heurística local, sin IA ni servidor (cero costo).
// Clasifica el tema por palabras clave (área) y el grado por banda, y propone 3 formatos con su justificación.
function normalizarTexto(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Coincidencia por palabra completa (evita "arte" dentro de "parte" o "suma" dentro de "consumo").
function hayPalabra(texto, patron) {
  return new RegExp("(^|[^a-z0-9])(?:" + patron + ")(?=$|[^a-z0-9])").test(texto);
}

const SUG_AREAS = {
  ingles: "ingles|english|verbs?|vocabulary|present simple|simple present|past simple|simple past|to be|phrasal verbs?",
  matematicas: "matematicas?|fraccion\\w*|decimal\\w*|numeros?|suma\\w*|restas?|restar|multiplic\\w*|divisi\\w*|dividir|ecuacion\\w*|algebra\\w*|geometri\\w*|areas?|perimetros?|porcentajes?|operaciones|calculo\\w*|estadistica|probabilidad\\w*|angulos?|triangulos?|poligonos?|polinomio\\w*|potencia\\w*|potenciacion|radicacion|proporcion\\w*|razones y proporciones|dinero|monedas?|billetes?|medidas?|conjuntos?|plano cartesiano|enteros|racionales|funcion lineal|derivadas?|limites?|trigonometri\\w*|teorema de pitagoras",
  lenguaje: "lenguaje|lengua castellana|espanol|ortografia|gramatica|sustantivos?|adjetivos?|verbos?|silabas?|acentuacion|tildes?|cuentos?|poesia|poemas?|fabulas?|mitos?|leyendas?|lectura|escritura|oraciones?|textos?|literatura|literari\\w*|signos de puntuacion|sinonimos?|antonimos?|letras?|vocales?|abecedario|alfabeto|comprension lectora|ensayos?|novelas?|genero lirico|genero narrativo",
  ciencias: "ciencias naturales|celulas?|ciclo del agua|plantas?|animales|ecosistemas?|cuerpo humano|sistema (?:digestivo|respiratorio|circulatorio|nervioso|oseo|muscular|excretor|reproductor|inmune)|organos?|fotosintesis|tabla periodica|elementos quimicos|atomos?|moleculas?|materia|energia|fuerzas?|movimiento|electricidad|magnetismo|quimica|fisica|biologia|genetica|adn|reproduccion|seres vivos|estados de la materia|mezclas?|ecologia|sistema solar|planetas?|reacciones? quimicas?|enlaces? quimicos?|ondas?|sonido|luz|virus|bacterias?|nutricion|alimentacion|medio ambiente|reciclaje|mitosis|meiosis|metamorfosis|volcan\\w*|clima|cadena alimenticia|leyes de newton",
  sociales: "ciencias sociales|historia|independencia|colonia\\w*|conquista|descubrimiento de america|revolucion\\w*|guerras?|siglos?|constitucion\\w*|democracia|gobierno|ramas del poder|derechos humanos|departamentos?|regiones naturales|geografia|mapas?|paises|continentes?|relieve|pisos termicos|economia|indigenas?|prehispanic\\w*|precolombin\\w*|civilizacion\\w*|mayas|aztecas|incas|muiscas|egipto|grecia|roma|edad media|renacimiento|bolivar|nueva granada|conflicto armado|municipios?|gran colombia|patria boba|frente nacional",
  arte: "musica|musicales?|notas musicales|ritmos?|instrumentos?|piano|canto|danzas?|baile|artes?|artistic\\w*|pintura|dibujo|colores primarios|teatro|educacion fisica|deportes?|futbol|baloncesto|voleibol|atletismo|juegos tradicionales|calentamiento|motricidad|pentagrama|escala musical",
  etica: "etica|valores|respeto|honestidad|convivencia|emociones?|sentimientos?|empatia|bullying|acoso escolar|religion|biblia|dios|parabolas?|sacramentos?|solidaridad|responsabilidad|tolerancia|autoestima|proyecto de vida|toma de decisiones|ciudadania|paz|cuidado de si"
};
const SUG_ORDEN_AREAS = ["matematicas", "ciencias", "sociales", "lenguaje", "arte", "etica"];
const SUG_NOMBRE_AREA = { matematicas: "matemáticas", lenguaje: "lenguaje", ciencias: "ciencias naturales", sociales: "ciencias sociales", ingles: "inglés", arte: "artes y educación física", etica: "ética y religión", general: "tema general" };

function areaDelTema(t) {
  if (hayPalabra(t, SUG_AREAS.ingles)) return "ingles";
  if (hayPalabra(t, "tabla periodica|elementos quimicos")) return "ciencias";
  let mejor = "general", puntos = 0;
  SUG_ORDEN_AREAS.forEach(a => {
    const n = (t.match(new RegExp("(^|[^a-z0-9])(?:" + SUG_AREAS[a] + ")(?=$|[^a-z0-9])", "g")) || []).length;
    if (n > puntos) { mejor = a; puntos = n; }
  });
  return mejor;
}

function bandaDelGrado(grado) {
  const g = normalizarTexto(grado);
  if (/dificultad|inclusion|adaptad/.test(g)) return "adaptada";
  if (/transicion|preescolar/.test(g)) return "t2";
  if (/superior|adulto|universi/.test(g)) return "m10";
  const m = g.match(/(\d{1,2})\s*°/) || g.match(/grado\s*(\d{1,2})/);
  const n = m ? parseInt(m[1], 10) : 6;
  if (n <= 2) return "t2";
  if (n <= 5) return "p35";
  if (n <= 9) return "s69";
  return "m10";
}

// Reglas por intención del tema (van primero). Cada una: patrón, área opcional, bandas opcionales y formatos con su razón.
const SUG_REGLAS = [
  { p: "tabla periodica|elementos quimicos", f: [
    ["tap-and-sort", "Clasificar elementos en metales, no metales y gases nobles ayuda a comprender cómo está organizada la tabla."],
    ["emparejar", "Unir cada símbolo químico con el nombre de su elemento afianza la nomenclatura básica."],
    ["jeopardy", "El tablero por categorías (grupos, propiedades, símbolos) permite repasar un tema amplio por partes."]] },
  { p: "fraccion\\w*|fraccionarios?", f: [
    ["fracciones-visuales", "Pintar y reconocer partes de un todo construye el significado de la fracción antes del procedimiento."],
    ["recta-numerica", "Ubicar fracciones en la recta desarrolla el sentido de orden y de magnitud."]] },
  { p: "decimal\\w*|numeros? (?:enteros|negativos|naturales|racionales)|enteros|negativos|recta numerica|valor posicional|orden de los numeros", f: [
    ["recta-numerica", "Ubicar números en la recta muestra su orden y su magnitud de forma visual."]] },
  { p: "dinero|monedas?|billetes?|precios?|compras?|ventas?|tienda|presupuesto|ahorro|vueltas|cambio de dinero", f: [
    ["problemas-tienda", "Comprar y dar cambio da sentido a las operaciones en una situación cotidiana."]] },
  { p: "sumas?|sumar|adicion|restas?|restar|sustraccion|multiplic\\w*|divisi\\w*|dividir|tablas? de multiplicar|operaciones|calculo mental|potenciacion|radicacion|potencias", f: [
    ["carrera-operaciones", "El cálculo mejora con práctica frecuente; los niveles permiten avanzar con retos graduales."],
    ["problemas-tienda", "Sumar y restar con precios y cambio da sentido a las operaciones en una situación cotidiana."]] },
  { p: "ecuacion\\w*|despeje|algebra\\w*|procedimientos?|factorizacion|productos notables", f: [
    ["detective-errores", "Hallar el paso equivocado en un procedimiento resuelto obliga a comprender cada paso, no solo el resultado."]] },
  { p: "independencia|historia|historic\\w*|siglos?|epocas?|cronolog\\w*|linea de tiempo|revolucion\\w*|conquista|colonia\\w*|guerras?|batallas?|edad media|prehispanic\\w*|precolombin\\w*|antigua|antiguos|frente nacional|gran colombia|patria boba", f: [
    ["linea-tiempo", "Los hechos con fecha se comprenden mejor al ordenarlos: ver qué pasó antes y después ayuda a explicar causas y consecuencias."]] },
  { p: "ciclos?|procesos?|pasos|etapas|fases|receta|metodo cientifico|digestion|fotosintesis|mitosis|meiosis|metamorfosis|germinacion|respiracion celular", f: [
    ["ordenar-secuencia", "El tema es un proceso: ordenar sus etapas obliga a pensar qué ocurre primero y por qué."]] },
  { p: "partes|celulas?|cuerpo humano|organos?|esqueleto|plantas?|flor|volcan\\w*|sistema solar|corazon|ojo|oido|dientes?|sistema (?:digestivo|respiratorio|circulatorio|nervioso|oseo|muscular)", f: [
    ["etiquetar-diagrama", "Tiene partes que se pueden señalar en un dibujo: ubicarlas y nombrarlas fija el vocabulario en su contexto."]] },
  { p: "clasificacion|tipos de|clases de|seres vivos|vertebrados|invertebrados|estados de la materia|reinos|alimentos|recursos naturales|sustantivos?|adjetivos?|mezclas?", f: [
    ["tap-and-sort", "Agrupar por características ayuda a construir los criterios de clasificación propios del tema."]] },
  { p: "ortografia|tildes?|acentuacion|signos de puntuacion|concordancia|gramatica|uso de la b y la v|uso de la c|mayusculas", f: [
    ["detective-errores", "Buscar el error en un texto desarrolla la revisión y la autocorrección ortográfica y gramatical."]] },
  { p: "argument\\w*|opinion|debates?|ensayos?|dilemas?|causas y consecuencias|pensamiento critico", f: [
    ["argumentacion", "Elegir la razón mejor sustentada ejercita el pensamiento crítico y la argumentación."]] },
  { p: "letras?|vocales?|silabas?|abecedario|alfabeto|lectoescritura|aprender a leer|primeras palabras", bandas: ["t2", "adaptada"], f: [
    ["lectoescritura-desde-cero", "Trabaja sonidos, sílabas y trazo de letras, propios de la alfabetización inicial."]] },
  { p: "musica|musicales?|notas musicales|ritmos?|piano|pentagrama|escala musical|instrumentos? musicales?|melodia", f: [
    ["piano-interactivo", "Explorar las notas en un teclado hace concreta la teoría musical y permite escuchar lo que se aprende."]] },
  { p: "vocabulario|palabras|terminos|conceptos clave|verbos?|sinonimos?|antonimos?", noArea: ["ingles"], f: [
    ["crucigrama", "Relacionar cada término con su definición consolida el vocabulario nuevo."],
    ["sopa-de-letras", "Buscar las palabras del tema ayuda a reconocer su escritura correcta."]] }
];

// Formatos por área (en orden de preferencia), con su razón.
const SUG_POR_AREA = {
  matematicas: [
    ["carrera-operaciones", "La práctica de cálculo con niveles de dificultad creciente afianza los procedimientos del tema."],
    ["detective-errores", "Revisar un procedimiento resuelto y encontrar el error desarrolla la comprensión y la autocorrección."],
    ["escalera-preguntas", "Los problemas de dificultad creciente permiten ver hasta dónde llega cada estudiante."],
    ["recta-numerica", "Representar cantidades en la recta apoya el sentido numérico."]],
  lenguaje: [
    ["completar-parrafo", "Completar un párrafo con la palabra adecuada trabaja la comprensión lectora y el vocabulario en contexto."],
    ["rompecabezas-frases", "Ordenar palabras para formar oraciones fortalece la construcción de frases con sentido."],
    ["crucigrama", "Relacionar términos con sus definiciones consolida el vocabulario del tema."],
    ["detective-errores", "Buscar errores en un texto desarrolla la revisión y la autocorrección."],
    ["mision-rescate", "Adivinar palabras letra por letra refuerza la ortografía de forma lúdica."]],
  ingles: [
    ["emparejar", "Unir cada palabra en inglés con su significado consolida el vocabulario nuevo."],
    ["completar-parrafo", "Completar oraciones en inglés con la palabra adecuada trabaja la forma correcta en contexto."],
    ["anagrama", "Ordenar letras para formar palabras en inglés refuerza su escritura correcta."],
    ["concentrese", "La memoria con cartas repasa pares de palabras en inglés y español con poca lectura."]],
  ciencias: [
    ["etiquetar-diagrama", "Señalar las partes o etapas en un dibujo relaciona cada concepto con su lugar."],
    ["mapa-conceptual-huecos", "Completar un mapa conceptual muestra cómo se relacionan los conceptos del tema."],
    ["tap-and-sort", "Clasificar por características desarrolla criterios científicos de comparación."],
    ["tarjetas-swipe", "Decidir si una afirmación es verdadera o falsa ayuda a detectar ideas erróneas frecuentes."],
    ["ordenar-secuencia", "Ordenar etapas o pasos ayuda a comprender los procesos naturales."]],
  sociales: [
    ["linea-tiempo", "Ordenar hechos en el tiempo permite relacionar causas y consecuencias."],
    ["mapa-conceptual-huecos", "Un mapa conceptual organiza actores, hechos y conceptos y muestra cómo se relacionan."],
    ["argumentacion", "Analizar razones sobre hechos sociales e históricos desarrolla el pensamiento crítico."],
    ["laberinto-decisiones", "Tomar decisiones en una historia con caminos ayuda a comprender las consecuencias de cada elección."],
    ["jeopardy", "El tablero por categorías permite repasar un tema amplio por partes."]],
  arte: [
    ["ordenar-secuencia", "Ordenar los pasos de una técnica, una rutina o un calentamiento afianza el procedimiento."],
    ["emparejar", "Unir conceptos con sus ejemplos (técnicas, artistas, movimientos o reglas) consolida el vocabulario del área."],
    ["tarjetas-swipe", "Verdadero o falso con tarjetas repasa reglas y conceptos de forma rápida."],
    ["concentrese", "La memoria con cartas repasa términos del área de forma lúdica."]],
  etica: [
    ["argumentacion", "Elegir la razón mejor sustentada ayuda a reflexionar sobre valores y decisiones."],
    ["laberinto-decisiones", "Las historias con caminos permiten anticipar las consecuencias de cada decisión."],
    ["tarjetas-swipe", "Decidir si una situación es correcta o no abre la conversación sobre normas y valores."],
    ["tap-and-sort", "Clasificar actitudes y situaciones ayuda a reconocer comportamientos que favorecen la convivencia."]]
};

// Formatos generales por banda, para temas ambiguos o para completar las 3 sugerencias.
const SUG_GENERALES = {
  t2: [["concentrese", "La memoria con cartas usa poca lectura y mantiene la atención en las edades pequeñas."],
       ["tap-and-sort", "Clasificar tocando y arrastrando es una actividad concreta, ideal para los primeros grados."],
       ["emparejar", "Unir parejas es una tarea sencilla que permite repasar cualquier tema."]],
  p35: [["escalera-preguntas", "Las preguntas de dificultad creciente y los comodines mantienen la motivación."],
        ["emparejar", "Unir conceptos con sus definiciones o ejemplos sirve para casi cualquier tema."],
        ["tarjetas-swipe", "Verdadero o falso con tarjetas detecta ideas erróneas de forma rápida."]],
  s69: [["escalera-preguntas", "Las preguntas de dificultad creciente y los comodines mantienen la motivación."],
        ["mapa-conceptual-huecos", "Completar un mapa conceptual muestra cómo se relacionan las ideas del tema."],
        ["trivia-reloj", "La trivia contra reloj repasa muchos contenidos en poco tiempo."]],
  m10: [["jeopardy", "El tablero por categorías permite repasar un tema amplio por partes."],
        ["argumentacion", "Elegir la razón mejor sustentada desarrolla el pensamiento crítico."],
        ["mapa-conceptual-huecos", "Completar un mapa conceptual exige relacionar las ideas, no solo recordarlas."]],
  adaptada: [["lectoescritura-adaptada", "Ofrece sílabas de colores, regleta y lectura en voz alta para apoyar a quienes tienen dificultades lectoras."],
             ["concentrese", "La memoria con cartas usa poca lectura y refuerza el vocabulario con repetición."],
             ["emparejar", "Unir parejas es una tarea concreta, con poca carga de lectura."]]
};

// Formatos que no se sugieren en ciertas bandas (por lectura, escritura o cronómetro).
const SUG_NO_BANDA = {
  t2: ["carrera-operaciones", "trivia-reloj", "lluvia-conceptos", "crucigrama", "jeopardy", "escape-room", "criptograma", "argumentacion", "detective-errores", "mapa-conceptual-huecos", "laberinto-decisiones", "completar-parrafo", "ruleta-saber", "rompecabezas-frases", "mision-rescate", "anagrama"],
  adaptada: ["carrera-operaciones", "trivia-reloj", "lluvia-conceptos", "jeopardy", "escape-room", "criptograma"],
  m10: ["problemas-tienda", "fracciones-visuales"]
};

function formatoPermitido(id, banda, area, musica) {
  if (!ACTIVITIES.some(a => a.id === id)) return false;
  if ((SUG_NO_BANDA[banda] || []).includes(id)) return false;
  if (id === "piano-interactivo") return musica;
  if (id === "lectoescritura-desde-cero") return banda === "t2" || banda === "adaptada";
  if (id === "lectoescritura-adaptada") return banda === "adaptada";
  if (id === "problemas-tienda") return banda !== "s69" || area === "matematicas";
  return true;
}

function sugerirJuegos(tema, grado) {
  const t = normalizarTexto(tema);
  const banda = bandaDelGrado(grado);
  const area = areaDelTema(t);
  const musica = hayPalabra(t, "musica|musicales?|notas musicales|ritmos?|piano|pentagrama|escala musical|instrumentos? musicales?|melodia");
  const lista = [];
  const agregar = ([id, razon]) => {
    if (lista.length < 3 && !lista.some(s => s.id === id) && formatoPermitido(id, banda, area, musica)) lista.push({ id, razon });
  };
  if (banda === "adaptada") agregar(SUG_GENERALES.adaptada[0]);
  SUG_REGLAS.forEach(r => {
    if (r.bandas && !r.bandas.includes(banda)) return;
    if (r.noArea && r.noArea.includes(area)) return;
    if (hayPalabra(t, r.p)) r.f.forEach(agregar);
  });
  const ambiguo = lista.length === 0 && area === "general";
  (SUG_POR_AREA[area] || []).forEach(agregar);
  SUG_GENERALES[banda].forEach(agregar);
  SUG_GENERALES.p35.forEach(agregar);
  return { area, banda, ambiguo, lista };
}

function escaparHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function mostrarSugeridos() {
  const panel = document.getElementById("sugeridos-panel");
  const btn = document.getElementById("sugeridos-btn");
  if (!panel || !btn) return;
  const tema = dom.topicInput ? dom.topicInput.value.trim() : "";
  panel.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  if (!tema) {
    panel.innerHTML = `<p class="sug-intro">Escribe primero el tema de la clase en el paso 1 para sugerirte juegos.</p>`;
    if (dom.topicInput) dom.topicInput.focus();
    return;
  }
  const gradoTexto = dom.gradeSelect && dom.gradeSelect.selectedOptions[0] ? dom.gradeSelect.selectedOptions[0].textContent.trim() : "";
  const r = sugerirJuegos(tema, dom.gradeSelect ? dom.gradeSelect.value : "");
  const intro = r.ambiguo
    ? `No reconocimos el área de «${escaparHtml(tema)}». Estos juegos sirven para casi cualquier tema en ${escaparHtml(gradoTexto)}:`
    : `Para «${escaparHtml(tema)}» (${SUG_NOMBRE_AREA[r.area]}, ${escaparHtml(gradoTexto)}) te sugerimos:`;
  panel.innerHTML = `<p class="sug-intro">${intro}</p><ol>` + r.lista.map(s => {
    const act = ACTIVITIES.find(a => a.id === s.id);
    const elegido = state.selectedActivityId === s.id;
    return `<li class="sug-item${elegido ? " elegido" : ""}" data-id="${s.id}">
      <div class="sug-texto"><h4>${escaparHtml(act.title)}</h4><p>${escaparHtml(s.razon)}</p></div>
      <button type="button" class="sug-usar" data-id="${s.id}" aria-label="Usar este juego: ${escaparHtml(act.title)}">${elegido ? "Elegido" : "Usar este"}</button>
    </li>`;
  }).join("") + `</ol>`;
}

function usarSugerido(id) {
  selectActivity(id);
  document.querySelectorAll("#sugeridos-panel .sug-item").forEach(li => {
    const es = li.dataset.id === id;
    li.classList.toggle("elegido", es);
    const b = li.querySelector(".sug-usar");
    if (b) b.textContent = es ? "Elegido" : "Usar este";
  });
  const act = ACTIVITIES.find(a => a.id === id);
  if (act && typeof showToast === "function") showToast(`Elegiste ${act.title}.`, "success");
}

function renderActivitySelectors() {
  if (!dom.activitiesGrid) return;
  dom.activitiesGrid.innerHTML = ACTIVITIES.map(act => `
    <div data-id="${act.id}" class="activity-card">
      <div>
        <div class="card-top">
          <div class="card-icon">
            ${getIcon(act.icon)}
          </div>
          <span class="card-num">#${act.number}</span>
        </div>
        <h5 class="card-title">${act.title}</h5>
      </div>
      <div class="card-badge">${act.badge}</div>
    </div>
  `).join("");
}

function renderCategoryPills() {
  dom.categoryPills.innerHTML = CATEGORIES.map(cat => `
    <button data-cat="${cat.id}" class="cat-pill ${cat.id === "all" ? "active" : ""}">
      ${cat.id === "all" ? cat.name : `${cat.name} (${cat.count})`}
    </button>
  `).join("");
}

function renderCatalog() {
  let list = ACTIVITIES;
  if (state.selectedCategory !== "all") {
    list = list.filter(a => a.category === state.selectedCategory);
  }
  if (state.searchQuery) {
    list = list.filter(a => 
      a.title.toLowerCase().includes(state.searchQuery) || 
      a.description.toLowerCase().includes(state.searchQuery) ||
      a.badge.toLowerCase().includes(state.searchQuery)
    );
  }

  if (!list.length) {
    dom.catalogGrid.innerHTML = '<p role="status" style="grid-column:1/-1; text-align:center; padding:40px 16px; color:var(--slate-500); font-size:16px;">No encontramos juegos con esa búsqueda. Prueba con otra palabra o elige otra categoría.</p>';
    return;
  }
  dom.catalogGrid.innerHTML = list.map(act => `
    <div class="catalog-card">
      <div>
        ${(window.MINIATURAS && window.MINIATURAS[act.id]) ? `<div class="catalog-thumb">${window.MINIATURAS[act.id]}</div>` : ""}
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div class="card-icon" style="background:var(--primary-light); color:var(--primary); width:44px; height:44px; border-radius:10px;">
            ${getIcon(act.icon)}
          </div>
          <span class="card-badge" style="background:#eaf5e0; color:#3a6b18; padding:3px 10px; border-radius:6px; font-size:12px; margin-top:0;">${act.badge}</span>
        </div>
        <h4 style="font-size:19px; color:var(--primary); margin-bottom:4px;">${act.title}</h4>
        <p style="font-size:13px; color:var(--slate-500); margin-bottom:8px;">${act.gradeRecommended}</p>
        <p style="font-size:14px; color:var(--slate-600); line-height:1.5; margin-bottom:16px;">${act.description}</p>
      </div>

      <div style="padding-top:14px; border-top:1px solid var(--slate-100); display:flex; gap:8px;">
        <button onclick="window.useActivityInGenerator('${act.id}')" class="btn-action" style="flex:1; background:var(--primary); color:white; border:none; justify-content:center;">
          ${getIcon("play")}
          <span>Usar este juego</span>
        </button>
        <button onclick="window.showPromptModal('${act.id}')" class="btn-action" title="Ver las instrucciones que recibe la IA" aria-label="Ver las instrucciones que recibe la IA">
          ${getIcon("copy")}
        </button>
      </div>
    </div>
  `).join("");
}

window.useActivityInGenerator = function(activityId) {
  selectActivity(activityId);
  switchTab("generator");
  dom.topicInput.focus();
  showToast("Listo. Ahora escribe el tema de tu clase.", "info");
};

window.showPromptModal = function(activityId) {
  const act = ACTIVITIES.find(a => a.id === activityId);
  if (!act) return;

  const samplePrompt = act.buildPrompt({
    topic: dom.topicInput.value.trim() || "[Tema de clase]",
    grade: dom.gradeSelect.value || "[Nivel Educativo]",
    keywords: dom.keywordsInput.value.trim() || "[10 Palabras clave]",
    instruction: dom.instructionInput.value.trim() || act.suggestedInstructions
  });

  dom.promptModalTitle.textContent = `Instrucciones para la IA: ${act.title}`;
  dom.promptModalCode.textContent = samplePrompt;
  dom.promptModalCopyBtn.onclick = () => {
    navigator.clipboard.writeText(samplePrompt).then(() => {
      showToast("Copiaste las instrucciones.", "success");
      closePromptModal();
    });
  };

  dom.promptModal.classList.remove("hidden");
  dom.promptModal.classList.add("flex");
};

function closePromptModal() {
  dom.promptModal.classList.add("hidden");
  dom.promptModal.classList.remove("flex");
}

// Lo que el docente elige para los ritmos de su salón. Sin elegir nada, el pedido no cambia.
const RITMOS = {
  apoyo: `CON APOYO (estudiantes que van más despacio).
  * Cada pregunta o reto pide RECONOCER una sola idea, con una frase de máximo 12 palabras.
  * Máximo 3 opciones, con diferencias muy claras entre sí.
  * Pista visible en cada pregunta, sin cronómetro (quítalo aunque el juego lo pida), intentos ilimitados y letra grande.
  * Ejemplo del nivel: "¿Con qué se hace una pared?" Ladrillos / Nubes / Agua.`,
  reto: `RETO (estudiantes que van más rápido). Las preguntas fáciles de una sola idea están PROHIBIDAS.
  * Cada pregunta o reto plantea una situación nueva de 2 o 3 frases y obliga a comparar, predecir qué pasaría, hallar la causa o relacionar dos ideas. Nada de "¿qué es...?" ni "¿qué usas para...?".
  * Las opciones falsas son del MISMO tipo, sobre el mismo asunto y de largo parecido a la correcta: cada una es una consecuencia o explicación que parece razonable y falla por un solo detalle. Antes de dejar una opción pregúntate: ¿se descarta sin pensar? Si es así, cámbiala. Prohibido usar colores, adornos o cosas que no tengan relación con la situación.
  * Cada pregunta usa un contexto distinto (casa, campo, deporte, transporte, colegio, mercado), sin repetir el mismo lugar.
  * Sin pistas automáticas y un punto extra por acertar al primer intento.`
};

function ajusteDeRitmo() {
  const n = Number(document.getElementById("cantidad-select")?.value) || 0;
  const nivel = RITMOS[document.getElementById("dificultad-select")?.value];
  if (!n && !nivel) return "";
  return "\n\nAJUSTE DEL DOCENTE (tiene prioridad sobre las cantidades y la dificultad indicadas antes):" +
    (n ? `\n- El juego tiene en total ${n} preguntas, retos o elementos por resolver (palabras, parejas, casos, casillas o salas, según el juego), ni más ni menos. Ajusta a esa cantidad el marcador, la calificación, el tablero y el texto de la instrucción.` : "") +
    (nivel ? `\n- Nivel de dificultad del juego: ${nivel}\n  La dificultad cambia CÓMO se pregunta, no qué temas se usan: si el juego es de saberes previos, sigue sin usar el vocabulario nuevo del tema.` : "");
}

async function handleGenerateActivity() {
  const topic = dom.topicInput.value.trim();
  const grade = dom.gradeSelect.value;
  const keywords = dom.keywordsInput.value.trim();
  const instruction = dom.instructionInput.value.trim();

  if (!topic) {
    if (dom.topicInput) {
      dom.topicInput.focus();
      dom.topicInput.scrollIntoView({ behavior: "smooth", block: "center" });
      dom.topicInput.style.border = "3px solid #ef4444";
      dom.topicInput.style.backgroundColor = "#fef2f2";
      setTimeout(() => {
        if (dom.topicInput) {
          dom.topicInput.style.border = "";
          dom.topicInput.style.backgroundColor = "";
        }
      }, 3500);
    }
    showToast("Escribe primero el tema de la clase.", "warning");
    dom.topicInput.focus();
    return;
  }



  if (false) {
    showToast("Peidagogos no está disponible por ahora. Inténtalo de nuevo en unos minutos.", "warning");
    switchTab("settings");
    return;
  }

  if (!state.selectedActivityId) state.selectedActivityId = 'sopa-de-letras';
  const act = ACTIVITIES.find(a => a.id === state.selectedActivityId);
  if (!act) { showToast('Elige un juego.', 'warning'); return; }

  const modo = dom.modoSelect && dom.modoSelect.value === "juego" && !FORMATOS_ESTRUCTURA_PROPIA.includes(act.id) ? "juego" : "completo";
  let compiledPrompt = act.buildPrompt({
    topic,
    grade,
    keywords: keywords || "[Elige 10 saberes previos: palabras o ideas que el estudiante de este grado ya conoce y que sirven de puente hacia el tema, SIN usar el vocabulario nuevo del tema]",
    instruction: instruction || act.suggestedInstructions
  });
  // Al inicio con lectura y taller se conserva la regla de saberes previos; al final el juego repasa el tema
  // (el servidor agrega la frase del momento).
  if (modo === "completo" && !(dom.momentoSelect && dom.momentoSelect.value === "final")) {
    compiledPrompt += reglaPedagogica({
      topic,
      grade,
      keywords: keywords || "los 10 saberes previos que elijas"
    });
  }
  if (modo === "juego") compiledPrompt = quitarLecturaYTaller(compiledPrompt);
  if (!FORMATOS_ESTRUCTURA_PROPIA.includes(act.id)) compiledPrompt += ajusteDeRitmo();

  try {
    state.isGenerating = true;
    updateGeneratingUI(true, textoArmando());
    
    let receivedHtml = "";
    receivedHtml = await generateActivityWithOpenRouter({
      prompt: compiledPrompt,
      model: getStoredModel(),

      onStatus: statusMsg => {
        dom.generatingText.textContent = statusMsg;
      },
      onChunk: accumulatedText => {
        // Actualizar barra de progreso estimada
        const len = accumulatedText.length;
        const progress = Math.min(96, Math.max(15, Math.floor(len / 45)));
        if (dom.generatingPct) dom.generatingPct.textContent = `${progress}%`;
        if (dom.generatingPhase) {
          if (progress < 30) {
            dom.generatingPhase.textContent = "Preparando los contenidos…";
          } else if (progress < 60) {
            dom.generatingPhase.textContent = "Armando el juego…";
          } else if (progress < 85) {
            dom.generatingPhase.textContent = modo === "juego" ? "Afinando el juego…" : "Escribiendo la lectura y el taller…";
          } else {
            dom.generatingPhase.textContent = "Últimos detalles…";
          }
        }
        dom.progressBar.style.width = `${progress}%`;
      }
    });

    state.currentHtmlOutput = receivedHtml;
    state.currentActivityMetadata = {
      activityTypeId: act.id,
      activityTitle: act.title,
      topic,
      grade
    };

    // Guardar en historial local
    saveActivityToHistory({
      activityTypeId: act.id,
      activityTitle: act.title,
      topic,
      grade,
      htmlContent: receivedHtml
    });

    // Cargar en el simulador
    loadIntoPreview(receivedHtml);
    dom.previewTitle.textContent = `${act.title}: ${topic}`;
    dom.previewSubtitle.textContent = `${grade} · Pruébala aquí y luego descárgala.`;
    
    // Desplazar vista hacia el simulador
    dom.previewSection.scrollIntoView({ behavior: "smooth" });
    if (!dom.previewSection.classList.contains("pei-full")) showToast("¡Tu actividad está lista!", "success");

  } catch (err) {
    console.error(err);
    showToast(err.message || "No pudimos crear la actividad. Inténtalo de nuevo.", "error");
  } finally {
    state.isGenerating = false;
    updateGeneratingUI(false);
  }
}

function updateGeneratingUI(isGenerating, message = "") {
  dom.generateBtn.disabled = isGenerating;
  if (isGenerating) {
    dom.generateBtn.innerHTML = `
      <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
      <span>Creando tu actividad…</span>
    `;
    if (dom.generatingModal) dom.generatingModal.classList.remove("hidden");
    if (dom.generatingPct) dom.generatingPct.textContent = "10%";
    if (dom.generatingPhase) dom.generatingPhase.textContent = "Empezando…";
    if (dom.generatingElapsed) dom.generatingElapsed.textContent = "0s";
    state.elapsedSeconds = 0;
    if (state.timerInterval) clearInterval(state.timerInterval);
    state.timerInterval = setInterval(() => {
      state.elapsedSeconds += 1;
      if (dom.generatingElapsed) dom.generatingElapsed.textContent = `${state.elapsedSeconds}s`;
    }, 1000);
    dom.generatingText.textContent = message;
    dom.progressBar.style.width = "15%";
  } else {
    dom.generateBtn.innerHTML = `
      ${getIcon("zap")}
      <span>Crear mi actividad</span>
    `;
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    if (dom.generatingModal) dom.generatingModal.classList.add("hidden");
    if (dom.generatingPct) dom.generatingPct.textContent = "0%";
    dom.progressBar.style.width = "0%";
  }
}

// Celular (vertical u horizontal): la actividad se abre a pantalla completa, como otra página.
// Debe coincidir con la consulta de css/styles.css.
const CONSULTA_CELULAR = "(max-width: 768px), (pointer: coarse) and (max-height: 500px)";

// Solo cambia una clase: el juego no se reinicia al entrar ni al salir
function ponerPantallaCompleta(activa) {
  dom.previewSection.classList.toggle("pei-full", activa);
  document.body.classList.toggle("pei-sin-scroll", activa);
}

function abrirPantallaCompleta() {
  if (!window.matchMedia(CONSULTA_CELULAR).matches) return;
  if (!(history.state && history.state.peiFull)) history.pushState({ peiFull: true }, "");
  ponerPantallaCompleta(true);
  showToast("Para salir, usa Atrás.", "info");
}

function loadIntoPreview(htmlContent) {
  dom.previewSection.classList.remove("hidden");
  
  // Usar srcdoc para aislamiento seguro y ejecución perfecta
  // Marco nuevo en vez de cambiar el de antes: así no suma un paso al historial
  // del navegador y un solo "Atrás" sale de la actividad
  const marco = dom.previewFrame.cloneNode(false);
  marco.srcdoc = adaptarAlCelular(htmlContent);
  dom.previewFrame.replaceWith(marco);
  dom.previewFrame = marco;
  abrirPantallaCompleta();
}

function renderSavedActivities() {
  const list = getSavedActivities();
  if (list.length === 0) {
    dom.libraryGrid.innerHTML = "";
    dom.libraryEmpty.classList.remove("hidden");
    return;
  }

  dom.libraryEmpty.classList.add("hidden");
  dom.libraryGrid.innerHTML = list.map(item => {
    const act = ACTIVITIES.find(a => a.id === item.activityTypeId) || { icon: "grid", badge: "Juego" };
    const dateFormatted = new Date(item.createdAt).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });

    return `
      <div class="catalog-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <div class="card-icon" style="background:var(--primary-light); color:var(--primary); width:40px; height:40px; border-radius:8px;">
              ${getIcon(act.icon)}
            </div>
            <span style="font-size:11px; color:var(--slate-400);">${dateFormatted}</span>
          </div>
          <span class="card-badge" style="background:#eaf5e0; color:#3a6b18; padding:3px 10px; border-radius:6px; font-size:12px;">${escaparHtml(item.activityTitle)}</span>
          <h4 style="font-size:19px; color:var(--primary); margin-top:8px; margin-bottom:4px;">${escaparHtml(item.topic)}</h4>
          <p style="font-size:13px; color:var(--slate-500); margin-bottom:16px;">${item.grade}</p>
        </div>

        <div style="padding-top:12px; border-top:1px solid var(--slate-100); display:flex; gap:8px;">
          <button onclick="window.loadSavedActivity('${item.id}')" class="btn-action" style="flex:1; background:var(--primary); color:white; border:none; justify-content:center;">
            ${getIcon("play")}
            <span>Jugar</span>
          </button>
          <button onclick="window.downloadSavedActivity('${item.id}')" class="btn-action" title="Descargar" aria-label="Descargar">
            ${getIcon("download")}
          </button>
          <button onclick="window.deleteSavedActivity('${item.id}')" class="btn-action" style="color:#b91c1c; border-color:#fecaca;" title="Borrar" aria-label="Borrar">
            ${getIcon("trash")}
          </button>
        </div>
      </div>
    `;
  }).join("");
}

window.loadSavedActivity = function(id) {
  const list = getSavedActivities();
  const found = list.find(item => item.id === id);
  if (!found) return;

  state.currentHtmlOutput = found.htmlContent;
  state.currentActivityMetadata = {
    activityTypeId: found.activityTypeId,
    activityTitle: found.activityTitle,
    topic: found.topic,
    grade: found.grade
  };

  loadIntoPreview(found.htmlContent);
  dom.previewTitle.textContent = `${found.activityTitle}: ${found.topic}`;
  dom.previewSubtitle.textContent = `${found.grade} · Guardada en Mis actividades`;
  
  switchTab("generator");
  dom.previewSection.scrollIntoView({ behavior: "smooth" });
  if (!dom.previewSection.classList.contains("pei-full")) showToast("Aquí está tu actividad.", "success");
};

window.downloadSavedActivity = function(id) {
  const list = getSavedActivities();
  const found = list.find(item => item.id === id);
  if (!found) return;

  const fileName = `Peidagogos_${found.activityTypeId}_${found.topic.replace(/[^a-zA-Z0-9_-]/g, "_")}.html`;
  downloadHtmlFile(fileName, found.htmlContent);
  showToast("Descarga iniciada.", "success");
};

window.deleteSavedActivity = function(id) {
  if (confirm("¿Quieres borrar esta actividad? No se puede deshacer.")) {
    deleteActivityFromHistory(id);
    renderSavedActivities();
    showToast("Actividad borrada.", "info");
  }
};

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

  window.handleGenerateActivity = handleGenerateActivity;
  window.showToast = showToast;
})();
