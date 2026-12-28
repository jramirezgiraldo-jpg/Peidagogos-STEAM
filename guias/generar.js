// Uso: node guias/generar.js "<carpeta con los PDF>"
// Copia los PDF a guias/pdf/ (minúsculas, sin tildes) y genera guias/index.html.
const fs = require("fs"), path = require("path");
const origen = process.argv[2];
if (!origen) { console.error("Falta la carpeta de origen."); process.exit(1); }
const salida = __dirname;
const tildes = { atencion:"atención", copia:"copia", evaluacion:"evaluación", resiliencia:"resiliencia", planeacion:"planeación", dinamicas:"dinámicas", comprension:"comprensión", gestion:"gestión", transiciones:"transiciones", pensamiento:"pensamiento", critico:"crítico", competencias:"competencias", semaforo:"semáforo", etico:"ético", anatomia:"anatomía", motivacion:"motivación", plantilla:"plantilla", estatica:"estática", dinamico:"dinámico", inclusion:"inclusión", educacion:"educación", evidencias:"evidencias", padres:"padres", hoja:"hoja", ruta:"ruta", dias:"días", lecciones:"lecciones", colegio:"colegio", publico:"público", estrategias:"estrategias", privacidad:"privacidad", curva:"curva", olvido:"olvido", ciencia:"ciencia", bajo:"bajo", costo:"costo", sin:"sin", dua:"DUA", piar:"PIAR", abj:"ABJ", abp:"ABP", steam:"STEAM", ia:"IA", icfes:"ICFES", pisa:"PISA", epc:"EpC", tpack:"TPACK", edtech:"EdTech", latam:"LATAM", datos:"datos", aula:"aula", docente:"docente", flujo:"flujo", semanal:"semanal", horas:"horas", kit:"kit", supervivencia:"supervivencia", internet:"internet", honestidad:"honestidad", radical:"radical", peidagogos:"Peidagogos", org:"org", prompts:"prompts", pedagogicos:"pedagógicos", momentos:"momentos", cooperativo:"cooperativo", aprendizaje:"aprendizaje", escolar:"escolar", invertida:"invertida", offline:"sin conexión", rapida:"rápida", cierre:"cierre", clase:"clase", maestro:"maestro", pack:"pack", herramientas:"herramientas", checklist:"lista de chequeo", real:"real", proceso:"proceso", para:"para", de:"de", del:"del", la:"la", el:"el", y:"y", vs:"frente a", en:"en", a:"a", los:"los", memoria:"memoria", ritmo:"ritmo" };
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const sinTildes = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const archivos = fs.readdirSync(origen).filter(f => /^\d+_[A-Z]+_.+\.pdf$/i.test(f)).sort();
const guias = archivos.map(f => {
  const [, num, clave, resto] = f.match(/^(\d+)_([^_]+)_(.+)\.pdf$/);
  let palabras = resto.split("_").map(p => tildes[sinTildes(p)] || p);
  if (sinTildes(palabras[0]) === "guia") palabras.shift();
  let titulo = palabras.join(" ");
  titulo = titulo.charAt(0).toUpperCase() + titulo.slice(1);
  const id = sinTildes(clave);
  const pdf = `${num.padStart(2, "0")}-${id}.pdf`;
  fs.mkdirSync(path.join(salida, "pdf"), { recursive: true });
  fs.copyFileSync(path.join(origen, f), path.join(salida, "pdf", pdf));
  return { num: num.padStart(2, "0"), id, clave: ({ATENCION:"Atención",CRITICO:"Crítico",ETICA:"Ética",JOVENES:"Jóvenes",CONEXION:"Conexión",INCLUSION:"Inclusión"})[clave] || clave.charAt(0) + clave.slice(1).toLowerCase(), titulo, pdf };
});
// Guías sueltas cuyo PDF ya vive en guias/pdf/
guias.push({ num:"31", id:"niveles", clave:"Niveles", titulo:"Una actividad en tres niveles", pdf:"31-niveles.pdf" });
guias.push({ num:"32", id:"memoria-repaso", clave:"Memoria", titulo:"Repaso de 5 minutos para empezar la clase", pdf:"32-repaso.pdf" });
guias.push({ num:"33", id:"juego", clave:"Juego", titulo:"Tres juegos listos para tu próxima clase", pdf:"33-juego.pdf" });
const tarjetas = guias.map(g => `<article class="tarjeta" id="${g.id}" data-t="${esc(sinTildes(g.titulo + " " + g.id))}"><div class="num">${g.num}</div><span class="etiqueta">${esc(g.clave)}</span><h2>${esc(g.titulo)}</h2><a class="boton" href="/guias/pdf/${g.pdf}" download>Descargar guía</a></article>`).join("\n");
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Guías para docentes · Peidagogos</title>
<meta name="description" content="${guias.length} guías en PDF, listas para imprimir, con estrategias prácticas para tus clases. Descárgalas sin registrarte.">
<link rel="canonical" href="https://peidagogos.org/guias">
<meta property="og:type" content="website"><meta property="og:site_name" content="Peidagogos"><meta property="og:locale" content="es_CO">
<meta property="og:title" content="Guías para docentes · Peidagogos"><meta property="og:description" content="${guias.length} guías en PDF, listas para imprimir, con estrategias prácticas para tus clases.">
<meta property="og:url" content="https://peidagogos.org/guias"><meta property="og:image" content="https://peidagogos.org/assets/icon-512.png">
<link rel="icon" href="/assets/favicon.png">
<style>
@font-face{font-family:Fredoka;src:url(/assets/fuentes/Fredoka.ttf) format("truetype");font-weight:300 700;font-display:swap}
@font-face{font-family:Inter;src:url(/assets/fuentes/Inter-Regular.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:Inter;src:url(/assets/fuentes/Inter-SemiBold.woff2) format("woff2");font-weight:500 600;font-display:swap}
@font-face{font-family:Inter;src:url(/assets/fuentes/Inter-Bold.woff2) format("woff2");font-weight:700 900;font-display:swap}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:#F4F8FC;color:#0A2540;line-height:1.5}
.cont{max-width:1100px;margin:0 auto;padding:24px 20px 56px}
.marca{display:inline-flex;align-items:center;gap:10px;font-family:Fredoka,Inter,sans-serif;font-weight:600;font-size:21px;color:#0A2540;text-decoration:none}.marca span{color:#0088CC}
h1{font-family:Fredoka,Inter,sans-serif;font-weight:600;font-size:clamp(28px,5vw,42px);margin:20px 0 6px}
.sub{margin:0 0 20px;color:#3d5873}
#buscar{width:100%;max-width:480px;padding:12px 14px;font:inherit;border:2px solid #cfdceb;border-radius:12px;background:#fff;color:#0A2540}
#buscar:focus{outline:3px solid #0088CC55;border-color:#0088CC}
#aviso{margin:14px 0 0;color:#3d5873}
.rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-top:22px}
.tarjeta{position:relative;background:#fff;border:1px solid #dbe6f2;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px;scroll-margin-top:16px}
.tarjeta:target{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B55}
.num{font-family:Fredoka,sans-serif;font-weight:600;font-size:15px;color:#68B92E}
.etiqueta{align-self:flex-start;background:#e6f4fb;color:#006a9e;font-weight:600;font-size:12px;padding:3px 10px;border-radius:99px}
.tarjeta h2{font-family:Fredoka,Inter,sans-serif;font-weight:500;font-size:19px;margin:0;flex:1}
.boton{display:inline-block;text-align:center;background:#0088CC;color:#fff;font-weight:600;text-decoration:none;padding:10px 14px;border-radius:10px}
.boton:hover{background:#006a9e}.boton:focus-visible{outline:3px solid #F59E0B}
.llamado{margin-top:36px;background:#0A2540;color:#fff;border-radius:18px;padding:28px 22px;text-align:center}
.llamado h2{font-family:Fredoka,sans-serif;font-weight:600;margin:0 0 8px}.llamado p{margin:0 0 16px;color:#cfe3f3}
.llamado a{display:inline-block;background:#68B92E;color:#0A2540;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px}
.oculta{display:none}
</style></head><body><div class="cont">
<a class="marca" href="/"><img src="/assets/pei/pei-neutral-sonrie-normal.svg" alt="" width="34" height="44">Peidagogos <span>STEAM</span></a>
<h1>Guías para docentes</h1>
<p class="sub">${guias.length} guías en PDF, sin registro y listas para imprimir. Elige una y descárgala.</p>
<input id="buscar" type="search" placeholder="Busca por tema, por ejemplo: evaluación" aria-label="Buscar guías" autocomplete="off">
<p id="aviso" class="oculta" role="status">No encontramos guías con esa búsqueda.</p>
<main class="rejilla" id="lista">
${tarjetas}
</main>
<section class="llamado"><h2>Crea tu propio juego en peidagogos.org</h2><p>Escribe el tema, elige el grado y recibe una actividad interactiva para tus estudiantes.</p><a href="/">Crear mi juego</a></section>
</div>
<script>
(function(){var q=document.getElementById("buscar"),t=document.querySelectorAll(".tarjeta"),a=document.getElementById("aviso");
function n(s){return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().trim()}
q.addEventListener("input",function(){var v=n(q.value),c=0;t.forEach(function(e){var ok=!v||e.getAttribute("data-t").indexOf(v)>-1;e.classList.toggle("oculta",!ok);if(ok)c++});a.classList.toggle("oculta",c>0)})})();
</script></body></html>
`;
fs.writeFileSync(path.join(salida, "index.html"), html);
console.log(guias.length + " guías generadas");
