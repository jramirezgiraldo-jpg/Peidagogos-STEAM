/* Miniaturas ilustradas de los 32 juegos (SVG en línea, sin imágenes externas).
   Uso: window.MINIATURAS[id] devuelve el SVG como texto, o "" si no existe. */
(function () {
  var C = {
    navy: "#0A2540", fondo: "#e6eef6", verde: "#68B92E", verdeOsc: "#4f8f22",
    azul: "#0088CC", naranja: "#F59E0B", rosa: "#E11D74", morado: "#8B2FC9",
    s100: "#f1f5f9", s200: "#e2e8f0", s300: "#cbd5e1", s400: "#94a3b8", s500: "#64748b", b: "#ffffff"
  };
  function r(x, y, w, h, fill, rx, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  function t(x, y, s, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" fill="' + fill + '" text-anchor="middle"' + (extra || "") + ">" + s + "</text>";
  }
  function c(x, y, rad, fill, extra) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  function l(x1, y1, x2, y2, stroke, w, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (extra || "") + "/>";
  }
  function svg(label, body) {
    return '<svg class="mini-svg" viewBox="0 0 160 90" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
      r(0, 0, 160, 90, C.fondo, 10) + body + "</svg>";
  }
  function bucle(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }

  var M = {};

  // 1. Sopa de letras
  (function () {
    var filas = ["QAMERBTL", "PLANTAUX", "ZOKSOLEV", "RHAGUAMI", "TIERRANB"];
    var b = r(22, 8, 116, 74, C.b, 8) + r(26, 26, 88, 14, C.verde, 7, ' opacity="0.35"');
    b += bucle(5, function (f) {
      return bucle(8, function (k) { return t(33 + k * 13.5, 21 + f * 14, filas[f][k], 10, f === 1 && k < 6 ? C.verdeOsc : C.navy); });
    });
    M["sopa-de-letras"] = svg("Miniatura de sopa de letras: cuadrícula de letras con la palabra PLANTA resaltada", b);
  })();

  // 2. Crucigrama
  (function () {
    var b = "", s = 12;
    // horizontal: fila y=34, columnas 0..5 desde x=10; vertical: columna 2 filas 0..4 desde y=10
    for (var i = 0; i < 6; i++) b += r(10 + i * s, 34, s, s, C.b, 1, ' stroke="' + C.navy + '" stroke-width="1"');
    for (var j = 0; j < 5; j++) if (j !== 2) b += r(34, 10 + j * s, s, s, C.b, 1, ' stroke="' + C.navy + '" stroke-width="1"');
    b += r(58, 58, s, s, C.b, 1, ' stroke="' + C.navy + '" stroke-width="1"') + r(70, 58, s, s, C.b, 1, ' stroke="' + C.navy + '" stroke-width="1"');
    b += t(16, 44, "A", 9, C.navy) + t(28, 44, "G", 9, C.navy) + t(40, 44, "U", 9, C.navy) + t(40, 20, "L", 9, C.navy);
    b += c(98, 22, 5, C.azul) + t(98, 25, "1", 7, C.b) + r(108, 19, 40, 6, C.s400, 3) + r(108, 28, 28, 5, C.s300, 2.5);
    b += c(98, 50, 5, C.naranja) + t(98, 53, "2", 7, C.b) + r(108, 47, 36, 6, C.s400, 3) + r(108, 56, 24, 5, C.s300, 2.5);
    M["crucigrama"] = svg("Miniatura de crucigrama: casillas cruzadas con letras y una lista de pistas numeradas", b);
  })();

  // 3. Emparejar columnas
  (function () {
    var b = "", ys = [12, 30, 48, 66];
    b += l(56, 18, 104, 54, C.verde, 2.5) + l(56, 36, 104, 18, C.azul, 2.5) + l(56, 54, 104, 72, C.naranja, 2.5);
    ys.forEach(function (y) { b += r(14, y, 42, 12, C.navy, 6) + r(104, y, 42, 12, C.b, 6, ' stroke="' + C.s300 + '"'); });
    b += c(56, 18, 3, C.verde) + c(104, 54, 3, C.verde) + c(56, 36, 3, C.azul) + c(104, 18, 3, C.azul) + c(56, 54, 3, C.naranja) + c(104, 72, 3, C.naranja);
    M["emparejar"] = svg("Miniatura de emparejar columnas: conceptos a la izquierda unidos con líneas a sus definiciones a la derecha", b);
  })();

  // 4. Concéntrese
  (function () {
    var b = "";
    for (var f = 0; f < 3; f++) for (var k = 0; k < 5; k++) {
      var x = 18 + k * 26, y = 8 + f * 26, abierta = (f === 0 && k === 1) || (f === 2 && k === 3);
      if (abierta) {
        b += r(x, y, 20, 22, C.b, 4, ' stroke="' + C.verde + '" stroke-width="1.5"') + '<path d="M' + (x + 10) + " " + (y + 5) + " L" + (x + 16) + " " + (y + 16) + " L" + (x + 4) + " " + (y + 16) + 'Z" fill="' + C.verde + '"/>';
      } else {
        b += r(x, y, 20, 22, C.navy, 4) + c(x + 10, y + 11, 4, "none", ' stroke="' + C.azul + '" stroke-width="1.5"');
      }
    }
    M["concentrese"] = svg("Miniatura de concéntrese: cartas boca abajo y dos cartas volteadas que forman pareja", b);
  })();

  // 5. Laberinto de decisiones
  (function () {
    var b = l(40, 45, 72, 24, C.s400, 2) + l(40, 45, 72, 66, C.s400, 2) + l(100, 24, 128, 14, C.s400, 2) + l(100, 24, 128, 34, C.s400, 2) + l(100, 66, 128, 66, C.s400, 2);
    b += r(12, 35, 30, 20, C.navy, 5) + r(18, 41, 18, 3, C.b, 1.5) + r(18, 47, 12, 3, C.b, 1.5);
    b += r(72, 15, 28, 18, C.azul, 5) + r(72, 57, 28, 18, C.naranja, 5);
    b += c(132, 14, 7, C.verde) + c(132, 34, 7, C.rosa) + c(132, 66, 7, C.morado);
    M["laberinto-decisiones"] = svg("Miniatura de laberinto de decisiones: una escena que se divide en caminos con finales distintos", b);
  })();

  // 6. Clasificar en grupos
  (function () {
    var b = r(34, 10, 30, 11, C.navy, 5.5) + r(70, 10, 24, 11, C.navy, 5.5) + r(100, 10, 28, 11, C.b, 5.5, ' stroke="' + C.verde + '" stroke-width="2"');
    b += r(50, 26, 28, 11, C.navy, 5.5) + r(84, 26, 30, 11, C.navy, 5.5);
    b += '<path d="M114 22 Q122 38 118 52" fill="none" stroke="' + C.verde + '" stroke-width="2" stroke-dasharray="3 3"/>';
    [[14, C.azul], [62, C.naranja], [110, C.verde]].forEach(function (g) {
      b += r(g[0], 56, 38, 26, C.b, 6, ' stroke="' + g[1] + '" stroke-width="2"') + r(g[0], 56, 38, 7, g[1], 3);
    });
    M["tap-and-sort"] = svg("Miniatura de clasificar en grupos: fichas arriba y tres canastas de colores donde se ubican", b);
  })();

  // 7. Escape room
  (function () {
    var b = r(18, 10, 44, 72, C.navy, 4) + r(24, 16, 32, 26, C.azul, 3, ' opacity="0.35"') + r(24, 48, 32, 28, C.azul, 3, ' opacity="0.35"') + c(54, 48, 3, C.naranja);
    b += r(76, 22, 72, 44, C.b, 8, ' stroke="' + C.s300 + '"');
    ["4", "7", "", ""].forEach(function (d, i) {
      b += r(83 + i * 15, 32, 12, 16, d ? C.navy : C.s100, 3, d ? "" : ' stroke="' + C.s400 + '" stroke-dasharray="2 2"') + (d ? t(89 + i * 15, 44, d, 10, C.b) : "");
    });
    b += r(96, 53, 32, 7, C.verde, 3.5);
    M["escape-room"] = svg("Miniatura de escape room: puerta cerrada y un candado con código de números por completar", b);
  })();

  // 8. Completar el párrafo
  (function () {
    var b = r(12, 10, 46, 6, C.s400, 3) + r(62, 8, 30, 10, C.verde, 3) + r(96, 10, 52, 6, C.s400, 3);
    b += r(12, 24, 70, 6, C.s400, 3) + r(86, 22, 30, 10, C.b, 3, ' stroke="' + C.azul + '" stroke-dasharray="3 2"') + r(120, 24, 28, 6, C.s400, 3);
    b += r(12, 38, 96, 6, C.s400, 3);
    b += r(12, 60, 136, 22, C.b, 6);
    b += r(18, 66, 28, 10, C.navy, 5) + r(52, 66, 34, 10, C.navy, 5) + r(92, 66, 24, 10, C.rosa, 5) + r(122, 66, 20, 10, C.navy, 5);
    M["completar-parrafo"] = svg("Miniatura de completar el párrafo: renglones con espacios en blanco y un banco de palabras debajo", b);
  })();

  // 9. Anagrama
  (function () {
    var b = "", des = ["R", "A", "L", "P", "E"], sol = ["P", "E", "R", "", ""];
    b += r(30, 8, 100, 8, C.s400, 4, ' opacity="0.7"');
    des.forEach(function (d, i) {
      var y = 24 + (i % 2) * 4;
      b += r(30 + i * 21, y, 17, 18, i < 3 ? C.s200 : C.naranja, 4) + t(38.5 + i * 21, y + 13, d, 11, i < 3 ? C.s400 : C.b);
    });
    sol.forEach(function (d, i) {
      b += r(30 + i * 21, 58, 17, 20, C.b, 4, ' stroke="' + (d ? C.verde : C.s300) + '" stroke-width="1.5"') + (d ? t(38.5 + i * 21, 72, d, 11, C.navy) : "");
    });
    M["anagrama"] = svg("Miniatura de anagrama: letras desordenadas arriba y casillas donde se forma la palabra", b);
  })();

  // 10. Ordenar los pasos
  (function () {
    var b = "", cols = [C.azul, C.verde, C.naranja, C.morado];
    for (var i = 0; i < 4; i++) {
      var y = 8 + i * 19;
      b += r(14, y, 132, 15, C.b, 5) + c(24, y + 7.5, 5, cols[i]) + t(24, y + 10.5, String(i + 1), 8, C.b);
      b += r(34, y + 5, 60 - i * 8, 5, C.s400, 2.5);
      b += '<path d="M122 ' + (y + 9) + " l4 -4 l4 4" + '" fill="none" stroke="' + C.navy + '" stroke-width="1.6" stroke-linecap="round"/>';
      b += '<path d="M134 ' + (y + 6) + " l4 4 l4 -4" + '" fill="none" stroke="' + C.navy + '" stroke-width="1.6" stroke-linecap="round"/>';
    }
    M["ordenar-secuencia"] = svg("Miniatura de ordenar los pasos: lista numerada con botones para subir y bajar cada paso", b);
  })();

  // 11. Etiquetar un dibujo
  (function () {
    var b = l(44, 80, 44, 36, C.verdeOsc, 3);
    b += '<ellipse cx="32" cy="56" rx="12" ry="6" fill="' + C.verde + '" transform="rotate(-25 32 56)"/>';
    b += '<ellipse cx="56" cy="48" rx="12" ry="6" fill="' + C.verde + '" transform="rotate(25 56 48)"/>';
    b += bucle(6, function (i) { var a = i * Math.PI / 3; return c((44 + Math.cos(a) * 9).toFixed(1), (28 + Math.sin(a) * 9).toFixed(1), 6, C.rosa); }) + c(44, 28, 5, C.naranja);
    b += r(30, 80, 28, 4, C.s400, 2);
    [[44, 28, 20, C.azul], [56, 48, 44, C.azul], [44, 70, 68, C.navy]].forEach(function (p, i) {
      b += l(p[0], p[1], 98, p[2], C.s500, 1.2, ' stroke-dasharray="2 2"') + c(p[0], p[1], 3.5, p[3], ' stroke="#fff" stroke-width="1.2"');
      b += r(98, p[2] - 7, 48, 14, i === 0 ? C.verde : C.b, 5, i === 0 ? "" : ' stroke="' + C.s300 + '"') + r(104, p[2] - 2, 28, 4, i === 0 ? C.b : C.s400, 2);
    });
    M["etiquetar-diagrama"] = svg("Miniatura de etiquetar un dibujo: una planta con puntos marcados unidos a sus nombres", b);
  })();

  // 12. Verdadero o falso con tarjetas
  (function () {
    var b = r(56, 14, 48, 64, C.s300, 8, ' transform="rotate(-6 80 46)"');
    b += r(56, 12, 48, 64, C.b, 8, ' stroke="' + C.s300 + '" transform="rotate(8 80 44)"');
    b += '<g transform="rotate(8 80 44)">' + r(64, 26, 32, 5, C.s400, 2.5) + r(64, 36, 26, 5, C.s400, 2.5) + r(64, 46, 30, 5, C.s400, 2.5) + "</g>";
    b += c(24, 45, 12, C.rosa) + l(19, 40, 29, 50, C.b, 3) + l(29, 40, 19, 50, C.b, 3);
    b += c(136, 45, 12, C.verde) + '<path d="M130 45 l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    M["tarjetas-swipe"] = svg("Miniatura de verdadero o falso: una tarjeta inclinada entre un botón de falso a la izquierda y de verdadero a la derecha", b);
  })();

  // 13. Misión rescate
  (function () {
    var b = "", pal = ["", "A", "", "", "A"];
    pal.forEach(function (d, i) { b += l(14 + i * 18, 34, 28 + i * 18, 34, C.navy, 2.5) + (d ? t(21 + i * 18, 30, d, 12, C.navy) : ""); });
    b += '<path d="M128 10 L146 16 V32 Q146 44 128 52 Q110 44 110 32 V16 Z" fill="' + C.azul + '"/>';
    b += bucle(4, function (i) { return r(116 + i * 6, 58, 5, 8, i < 3 ? C.verde : C.s300, 1.5); });
    b += bucle(7, function (i) { var u = i === 1 || i === 4; return r(14 + i * 19, 70, 15, 13, u ? C.s300 : C.b, 3) + t(21.5 + i * 19, 80, "BCDEMOS"[i], 8, u ? C.s500 : C.navy); });
    M["mision-rescate"] = svg("Miniatura de misión rescate: palabra con espacios por adivinar, un escudo con barra de energía y letras para elegir", b);
  })();

  // 14. Lluvia de conceptos
  (function () {
    var b = "";
    [[18, 10, C.navy, 30], [70, 26, C.verde, 34], [118, 6, C.navy, 28], [40, 50, C.navy, 32], [104, 46, C.navy, 30]].forEach(function (p) {
      b += l(p[0] + p[3] / 2, p[1] - 6, p[0] + p[3] / 2, p[1] - 1, C.s400, 1.5) + r(p[0], p[1], p[3], 11, p[2], 5.5);
    });
    b += c(87, 31.5, 9, "none", ' stroke="' + C.verde + '" stroke-width="1.5" opacity="0.6"');
    b += r(10, 78, 140, 4, C.navy, 2, ' opacity="0.25"');
    M["lluvia-conceptos"] = svg("Miniatura de lluvia de conceptos: palabras que caen por la pantalla y una tocada en verde", b);
  })();

  // 15. Rompecabezas de frases
  (function () {
    function pieza(x, y, w, fill) { return r(x, y, w, 14, fill, 3) + c(x + w, y + 7, 3.5, fill); }
    var b = pieza(14, 12, 34, C.azul) + pieza(62, 18, 28, C.naranja) + pieza(104, 10, 30, C.morado) + pieza(36, 34, 40, C.rosa);
    b += r(12, 58, 136, 22, C.b, 6, ' stroke="' + C.s300 + '" stroke-dasharray="3 2"');
    b += pieza(18, 62, 30, C.verde) + pieza(55, 62, 26, C.verde);
    M["rompecabezas-frases"] = svg("Miniatura de rompecabezas de frases: pedazos de colores sueltos y una franja donde se arma la frase", b);
  })();

  // 16. Trivia contra reloj
  (function () {
    var b = c(28, 28, 16, C.b) + '<circle cx="28" cy="28" r="13" fill="none" stroke="' + C.s200 + '" stroke-width="4"/>';
    b += '<circle cx="28" cy="28" r="13" fill="none" stroke="' + C.naranja + '" stroke-width="4" stroke-dasharray="54 82" transform="rotate(-90 28 28)" stroke-linecap="round"/>';
    b += t(28, 32, "15", 10, C.navy);
    b += r(52, 16, 96, 8, C.navy, 4) + r(52, 28, 64, 6, C.s400, 3);
    b += r(12, 52, 66, 13, C.b, 5) + r(82, 52, 66, 13, C.verde, 5) + r(12, 69, 66, 13, C.b, 5) + r(82, 69, 66, 13, C.b, 5);
    M["trivia-reloj"] = svg("Miniatura de trivia contra reloj: un reloj de 15 segundos, una pregunta y cuatro respuestas", b);
  })();

  // 17. Ruleta del saber
  (function () {
    var cx = 56, cy = 46, R = 36, cols = [C.azul, C.verde, C.naranja, C.rosa, C.morado, C.navy], b = "";
    for (var i = 0; i < 6; i++) {
      var a1 = (i * 60 - 90) * Math.PI / 180, a2 = ((i + 1) * 60 - 90) * Math.PI / 180;
      b += '<path d="M' + cx + " " + cy + " L" + (cx + R * Math.cos(a1)).toFixed(1) + " " + (cy + R * Math.sin(a1)).toFixed(1) +
        " A" + R + " " + R + " 0 0 1 " + (cx + R * Math.cos(a2)).toFixed(1) + " " + (cy + R * Math.sin(a2)).toFixed(1) + 'Z" fill="' + cols[i] + '"/>';
    }
    b += c(cx, cy, R, "none", ' stroke="#fff" stroke-width="2"') + c(cx, cy, 7, C.b) + '<path d="M50 2 H62 L56 14 Z" fill="' + C.navy + '"/>';
    b += r(104, 26, 44, 38, C.b, 6) + r(110, 33, 32, 5, C.navy, 2.5) + r(110, 43, 24, 4, C.s400, 2) + r(110, 51, 28, 4, C.s400, 2);
    M["ruleta-saber"] = svg("Miniatura de ruleta del saber: rueda de colores con un indicador arriba y una pregunta al lado", b);
  })();

  // 18. Criptograma
  (function () {
    var b = "", msg = ["S", "", "C", "", "E", "", "O"], num = ["", "7", "", "3", "", "9", ""];
    msg.forEach(function (d, i) {
      var x = 13 + i * 20;
      b += r(x, 14, 16, 20, d ? C.navy : C.b, 4, d ? "" : ' stroke="' + C.s300 + '"') + (d ? t(x + 8, 28, d, 11, C.b) : t(x + 8, 28, num[i], 9, C.s400));
    });
    b += r(13, 48, 134, 32, C.b, 6) + r(20, 55, 80, 6, C.navy, 3) + r(20, 66, 56, 5, C.s400, 2.5) + c(130, 64, 8, C.verde) + '<path d="M126 64 l3 3 l6 -6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    M["criptograma"] = svg("Miniatura de criptograma: mensaje secreto con algunas letras reveladas y una pregunta respondida", b);
  })();

  // 19. Tablero de pistas
  (function () {
    var b = "", cols = [C.azul, C.verde, C.naranja, C.morado];
    for (var k = 0; k < 4; k++) {
      var x = 12 + k * 35;
      b += r(x, 8, 31, 9, cols[k], 3);
      for (var f = 0; f < 3; f++) {
        var usada = k === 1 && f === 0;
        b += r(x, 21 + f * 21, 31, 18, usada ? C.s300 : C.navy, 3) + (usada ? "" : t(x + 15.5, 34 + f * 21, String((f + 1) * 100), 9, C.naranja));
      }
    }
    M["jeopardy"] = svg("Miniatura de tablero de pistas: categorías de colores y casillas de 100, 200 y 300 puntos", b);
  })();

  // 20. Piano para tocar
  (function () {
    var b = r(8, 22, 144, 62, C.navy, 6), n = 14, w = 140 / n;
    for (var i = 0; i < n; i++) b += r((10 + i * w).toFixed(1), 24, (w - 1).toFixed(1), 58, i === 4 ? C.verde : C.b, 2);
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach(function (i) { b += r((10 + (i + 1) * w - 3).toFixed(1), 24, 5.5, 34, C.navy, 1.5); });
    b += c(110, 14, 4, C.navy) + l(114, 14, 114, 4, C.navy, 1.6) + c(124, 12, 4, C.navy) + l(128, 12, 128, 2, C.navy, 1.6) + l(114, 4, 128, 2, C.navy, 2.2);
    M["piano-interactivo"] = svg("Miniatura de piano para tocar: teclado de dos octavas con una tecla resaltada y notas musicales", b);
  })();

  // 21. Lectura adaptada
  (function () {
    var b = "", filas = [[18, 14, 20, 16, 22, 18], [22, 16, 18, 24, 14], [16, 20, 18, 14, 22, 16]];
    b += r(10, 33, 140, 18, C.naranja, 5, ' opacity="0.22"');
    filas.forEach(function (f, j) {
      var x = 16;
      f.forEach(function (w, i) { b += r(x, 16 + j * 21, w, 8, j === 1 ? (i % 2 ? C.rosa : C.azul) : C.s400, 3); x += w + (i % 2 ? 6 : 1.5); });
    });
    b += '<path d="M132 70 h4 l6 -5 v16 l-6 -5 h-4 Z" fill="' + C.navy + '"/>' + '<path d="M145 69 q4 4 0 8" fill="none" stroke="' + C.navy + '" stroke-width="1.6" stroke-linecap="round"/>';
    M["lectoescritura-adaptada"] = svg("Miniatura de lectura adaptada: renglones con sílabas de colores, una regleta que resalta el renglón y un parlante", b);
  })();

  // 22. Lectoescritura inicial
  (function () {
    var b = r(10, 30, 30, 24, C.navy, 4) + r(26, 20, 12, 12, C.navy, 2) + r(14, 34, 10, 8, C.azul, 2);
    ["MA", "PA", "SA"].forEach(function (s, i) {
      var x = 46 + i * 36;
      b += l(x - 6, 48, x, 48, C.s500, 2) + r(x, 30, 32, 24, [C.verde, C.naranja, C.rosa][i], 4) + t(x + 16, 46, s, 11, C.b);
      b += c(x + 8, 57, 4, C.s500) + c(x + 24, 57, 4, C.s500);
    });
    b += c(18, 57, 4, C.s500) + c(32, 57, 4, C.s500) + r(6, 63, 148, 2, C.s300, 1);
    b += '<path d="M60 76 q-6 -6 -12 0 q-4 6 2 8 q6 1 10 -4 v6" fill="none" stroke="' + C.azul + '" stroke-width="2" stroke-dasharray="2 2" stroke-linecap="round"/>';
    b += l(30, 86, 130, 86, C.s300, 1) + l(30, 72, 130, 72, C.s300, 1, ' stroke-dasharray="2 3"');
    M["lectoescritura-desde-cero"] = svg("Miniatura de lectoescritura inicial: un tren con vagones de sílabas y una letra punteada para trazar", b);
  })();

  // 23. Carrera de operaciones
  (function () {
    var b = r(14, 10, 132, 34, C.b, 8) + t(80, 34, "7 × 8 = ?", 17, C.navy);
    b += r(14, 50, 132, 8, C.s200, 4) + r(14, 50, 84, 8, C.naranja, 4);
    ["1", "2", "3", "4", "5", "6"].forEach(function (n, i) { b += r(16 + i * 22, 64, 18, 18, i === 2 ? C.verde : C.b, 4) + t(25 + i * 22, 77, n, 10, i === 2 ? C.b : C.navy); });
    b += c(148, 22, 7, C.b, ' stroke="' + C.navy + '" stroke-width="2"') + l(148, 22, 148, 17, C.navy, 1.6) + l(148, 22, 151, 24, C.navy, 1.6);
    M["carrera-operaciones"] = svg("Miniatura de carrera de operaciones: una multiplicación, una barra de tiempo y botones de números", b);
  })();

  // 24. Recta numérica
  (function () {
    var b = l(12, 52, 148, 52, C.navy, 2.5);
    for (var i = 0; i <= 8; i++) { var x = 16 + i * 16; b += l(x, i % 4 === 0 ? 44 : 47, x, i % 4 === 0 ? 60 : 57, C.navy, 2); }
    b += t(16, 74, "0", 10, C.navy) + t(80, 74, "1/2", 10, C.navy) + t(144, 74, "1", 10, C.navy);
    b += '<path d="M104 26 h16 v10 l-8 8 l-8 -8 Z" fill="' + C.verde + '"/>' + t(112, 22, "3/4", 10, C.verdeOsc);
    M["recta-numerica"] = svg("Miniatura de recta numérica: una recta de 0 a 1 con un marcador verde en tres cuartos", b);
  })();

  // 25. Fracciones visuales
  (function () {
    var b = c(42, 45, 28, C.b, ' stroke="' + C.navy + '" stroke-width="2"');
    b += '<path d="M42 45 L42 17 A28 28 0 0 1 70 45 Z" fill="' + C.azul + '"/><path d="M42 45 L70 45 A28 28 0 0 1 42 73 Z" fill="' + C.azul + '"/>';
    b += l(42, 17, 42, 73, C.navy, 2) + l(14, 45, 70, 45, C.navy, 2);
    for (var i = 0; i < 4; i++) b += r(84 + i * 15, 24, 14, 18, i < 1 ? C.naranja : C.b, 2, ' stroke="' + C.navy + '" stroke-width="1.5"');
    b += t(98, 66, "2/4", 12, C.navy) + t(132, 66, "1/4", 12, C.navy) + l(70, 45, 92, 60, C.s400, 1.5, ' stroke-dasharray="3 3"');
    M["fracciones-visuales"] = svg("Miniatura de fracciones visuales: un círculo con la mitad pintada y una barra con un cuarto pintado", b);
  })();

  // 26. La tienda
  (function () {
    var b = r(8, 8, 96, 74, C.b, 8);
    [[C.verde, "$500"], [C.naranja, "$800"], [C.azul, "$300"], [C.rosa, "$700"]].forEach(function (p, i) {
      var x = 16 + (i % 2) * 44, y = 14 + Math.floor(i / 2) * 34;
      b += c(x + 16, y + 10, 8, p[0]) + t(x + 16, y + 30, p[1], 9, C.navy);
    });
    b += r(110, 16, 42, 22, C.verde, 3, ' opacity="0.85"') + t(131, 31, "$2.000", 9, C.b);
    b += c(122, 54, 9, C.naranja) + t(122, 57, "500", 7, C.b) + c(142, 58, 7, C.s400) + t(142, 61, "100", 6, C.b);
    b += t(131, 80, "cambio", 9, C.navy);
    M["problemas-tienda"] = svg("Miniatura de la tienda: productos con precios, un billete y monedas para dar el cambio", b);
  })();

  // 27. Línea de tiempo
  (function () {
    var b = l(10, 58, 150, 58, C.navy, 3), xs = [24, 62, 100, 138], an = ["1810", "1819", "1886", "1991"];
    xs.forEach(function (x, i) { b += c(x, 58, 5, i < 3 ? C.verde : C.b, ' stroke="' + C.navy + '" stroke-width="2"') + t(x, 80, an[i], 9, C.navy); });
    xs.slice(0, 3).forEach(function (x) { b += r(x - 16, 18, 32, 22, C.b, 4, ' stroke="' + C.s300 + '"') + l(x, 40, x, 52, C.s400, 1.5) + r(x - 11, 25, 22, 3, C.s400, 1.5) + r(x - 11, 31, 15, 3, C.s300, 1.5); });
    b += r(120, 10, 34, 22, C.naranja, 4, ' transform="rotate(8 137 21)"');
    M["linea-tiempo"] = svg("Miniatura de línea de tiempo: tarjetas ubicadas sobre una línea con años y una tarjeta por ubicar", b);
  })();

  // 28. Bingo de conceptos
  (function () {
    var b = r(10, 8, 74, 74, C.b, 6);
    for (var f = 0; f < 3; f++) for (var k = 0; k < 3; k++) {
      var x = 14 + k * 23, y = 12 + f * 23, mk = (f === k);
      b += r(x, y, 20, 20, mk ? C.verde : C.s100, 3) + r(x + 4, y + 8, 12, 3, mk ? C.b : C.s400, 1.5);
    }
    b += l(16, 14, 78, 76, C.navy, 2, ' opacity="0.5"');
    b += r(94, 16, 56, 46, C.navy, 6) + r(100, 26, 44, 4, C.b, 2) + r(100, 34, 36, 4, C.s300, 2) + r(100, 42, 40, 4, C.s300, 2);
    b += r(100, 68, 44, 14, C.naranja, 7) + t(122, 78, "Siguiente", 8, C.b);
    M["bingo-conceptos"] = svg("Miniatura de bingo de conceptos: un cartón con una diagonal marcada y la tarjeta de definiciones del docente", b);
  })();

  // 29. Escalera de preguntas
  (function () {
    var b = "";
    for (var i = 0; i < 5; i++) b += r(10 + i * 14, 70 - i * 13, 14, 13 + i * 13, i === 2 ? C.verde : C.s300, 1);
    b += c(45, 36, 4, C.navy);
    b += r(90, 10, 60, 14, C.b, 4) + r(90, 28, 60, 12, C.b, 4) + r(90, 44, 60, 12, C.azul, 4) + r(90, 60, 60, 12, C.b, 4);
    b += c(100, 82, 6, C.naranja) + t(100, 85, "50", 6, C.b) + c(116, 82, 6, C.naranja) + t(116, 85, "?", 8, C.b);
    M["escalera-preguntas"] = svg("Miniatura de escalera de preguntas: escalones con el actual resaltado, opciones de respuesta y comodines", b);
  })();

  // 30. Detective de errores
  (function () {
    var b = r(10, 10, 104, 70, C.b, 6);
    b += t(62, 28, "12 + 9 = 21", 11, C.navy) + t(62, 46, "21 × 2 = 44", 11, C.rosa) + t(62, 64, "44 − 4 = 40", 11, C.navy);
    b += r(20, 36, 84, 14, C.rosa, 4, ' fill-opacity="0.12" stroke="' + C.rosa + '"');
    b += c(130, 44, 14, C.b, ' stroke="' + C.navy + '" stroke-width="3"') + l(140, 54, 152, 66, C.navy, 4);
    M["detective-errores"] = svg("Miniatura de detective de errores: un cálculo paso a paso con un renglón equivocado resaltado y una lupa", b);
  })();

  // 31. Mapa conceptual con huecos
  (function () {
    var b = l(80, 22, 36, 50, C.s500, 1.5) + l(80, 22, 124, 50, C.s500, 1.5) + l(36, 58, 36, 72, C.s500, 1.5);
    b += r(56, 8, 48, 16, C.navy, 4) + r(64, 14, 32, 4, C.b, 2);
    b += r(14, 44, 44, 14, C.b, 4, ' stroke="' + C.navy + '"') + r(22, 49, 28, 4, C.s400, 2);
    b += r(102, 44, 44, 14, C.b, 4, ' stroke="' + C.azul + '" stroke-dasharray="3 2"');
    b += r(14, 70, 44, 14, C.b, 4, ' stroke="' + C.azul + '" stroke-dasharray="3 2"');
    b += r(92, 70, 52, 14, C.verde, 7) + r(102, 75, 32, 4, C.b, 2);
    M["mapa-conceptual-huecos"] = svg("Miniatura de mapa conceptual con huecos: cajas unidas por líneas, dos cajas vacías y un concepto para ubicar", b);
  })();

  // 32. La mejor razón
  (function () {
    var b = r(10, 8, 140, 18, C.navy, 5) + r(18, 15, 90, 4, C.b, 2);
    [0, 1, 2].forEach(function (i) {
      var y = 32 + i * 18, ok = i === 1;
      b += r(10, y, 140, 14, ok ? C.verde : C.b, 5, ok ? "" : ' stroke="' + C.s300 + '"') + r(28, y + 5, 70 + i * 10, 4, ok ? C.b : C.s400, 2);
      b += c(19, y + 7, 3.5, ok ? C.b : C.s300);
    });
    M["argumentacion"] = svg("Miniatura de la mejor razón: una afirmación arriba y tres razones, con la mejor resaltada en verde", b);
  })();

  window.MINIATURAS = M;
})();
