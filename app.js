// No necesitas editar este archivo. Cambia el contenido en data.json.
// Tu avance se guarda en el navegador (localStorage), nunca en GitHub.

const CLAVE = "plan-2027";
const $ = (id) => document.getElementById(id);
let datos;
let actual = 1;
let metaAbierta = window.innerWidth > 1000 ? 0 : -1;
let avance = { hechas: {}, revision: {} };

// ---------- Guardar y leer el avance ----------
function leerAvance() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (guardado && guardado.hechas) avance = { revision: {}, ...guardado };
  } catch (e) { /* sin avance previo o almacenamiento bloqueado */ }
}
function guardarAvance() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(avance));
  } catch (e) {
    avisar("Este navegador no deja guardar el avance. Sal del modo incógnito e intenta de nuevo.");
  }
}

// ---------- Ayudas ----------
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}
function avisar(texto) {
  $("aviso").textContent = texto;
  $("aviso").hidden = false;
}
const semana = (n) => datos.semanas.find((s) => s.numero === n);
const bloqueDe = (n) => datos.bloques.find((b) => n >= b.desde && n <= b.hasta);
const llave = (n, tarea) => `S${n}|${tarea}`;

function fechasDe(n) {
  const [a, m, d] = datos.fecha_inicio.split("-").map(Number);
  const inicio = new Date(a, m - 1, d + (n - 1) * 7);
  const fin = new Date(a, m - 1, d + (n - 1) * 7 + 6);
  return { inicio, fin };
}
function textoFechas(n) {
  const { inicio, fin } = fechasDe(n);
  const f = (x) => x.toLocaleDateString("es-CO", { day: "numeric", month: "long" });
  return `Del ${f(inicio)} al ${f(fin)}`;
}
function semanaDeHoy() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const s = datos.semanas.find((x) => {
    const { inicio, fin } = fechasDe(x.numero);
    return hoy >= inicio && hoy <= fin;
  });
  return s ? s.numero : null;
}
function cuenta(n) {
  const tareas = semana(n).tareas;
  const hechas = tareas.filter((t) => avance.hechas[llave(n, t)]).length;
  return { hechas, total: tareas.length, pct: Math.round((hechas / tareas.length) * 100) };
}
// Semáforo: verde, amarillo o rojo. Rojo solo aparece cuando la semana ya terminó.
function luz(n) {
  const { hechas, pct } = cuenta(n);
  const terminada = fechasDe(n).fin < new Date().setHours(0, 0, 0, 0);
  if (pct >= datos.meta_semanal) return ["verde", "cumplida"];
  if (terminada && pct >= 60) return ["amarilla", "recorta una tarea"];
  if (terminada) return ["roja", "por debajo de 60 %"];
  if (hechas) return ["curso", "con avance"];
  return ["", "sin empezar"];
}

// ---------- Iconos ----------
// Cada área tiene un dibujo. Se elige por la primera palabra del texto.
const ICONOS = [
  [/^ingl/i, "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5"],
  [/^(redes|vpn)/i, "M12 7v5M12 12H6v4M12 12h6v4M10 3h4v4h-4zM4 16h4v4H4zM16 16h4v4h-4z"],
  [/^finanzas/i, "M4 20h16M6 16v-4M11 16V8M16 16v-6M5 7l5-4 4 3 5-4"],
  [/^(psicolog)/i, "M9 21v-3H7v-4H5l2-4a6 6 0 1 1 11 4c-1 1-2 2-2 4v3M10 9h5M12.5 6.5v5"],
  [/^leyes/i, "M12 3v17M7 20h10M5 6h14M5 6l-3 7h6zM19 6l-3 7h6z"],
  [/^(empleo|noc|soc|siem|incidente)/i, "M2 12h4l3-8 5 16 3-8h5"],
  [/^(laboratorio|gpo)/i, "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h4M12 17h4"],
  [/^seguridad/i, "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"],
  [/^(comunicaci|ejecutivos)/i, "M4 10v4h4l8 5V5l-8 5zM19 9c1.5 2 1.5 4 0 6"],
  [/^(paneles|solar)/i, "M5 11h14l2 9H3zM12 11v9M4 15.5h16M12 2v3M6 4l2 2M18 4l-2 2"],
  [/^c[áa]mara/i, "M3 7h4l2-3h6l2 3h4v12H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  [/^liderazgo/i, "M6 21V3M6 4h12l-3 4 3 4H6"],
  [/^correr/i, "M14 4h.01M7 21l3-5 3 2v4M6 11l4-4 4 2 2 3h3M13 9l-3 7"],
  [/^proyectos/i, "M12 3l2.5 6 6.5 .5-5 4.2 1.6 6.3L12 16.5 6.4 20 8 13.7 3 9.5 9.5 9z"],
  [/^prueba/i, "M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4l3 2M10 2h4"],
];
const SVG = "http://www.w3.org/2000/svg";
function trazo(etiqueta, atributos, texto) {
  const el = document.createElementNS(SVG, etiqueta);
  for (const k in atributos) el.setAttribute(k, atributos[k]);
  if (texto !== undefined) el.textContent = texto;
  return el;
}
function hexagono(nombre) {
  const caso = ICONOS.find(([patron]) => patron.test(nombre));
  const svg = trazo("svg", { class: "hexa", viewBox: "0 0 52 57", "aria-hidden": "true" });
  svg.append(
    trazo("path", { class: "borde", d: "M26 2 49 15.5v26L26 55 3 41.5v-26z" }),
    trazo("path", { class: "aro", d: "M26 7.5 44.5 18v21L26 49.5 7.5 39V18z" }),
    trazo("path", { class: "dibujo", transform: "translate(14 16.5)", d: caso ? caso[1] : "M4 12l5 5L20 6" })
  );
  return svg;
}

// ---------- Portada ----------
const DIA = 86400000;
const hoyCero = () => new Date(new Date().setHours(0, 0, 0, 0));
const diaMes = (f) => f.toLocaleDateString("es-CO", { day: "numeric", month: "long" });
function faltan(fecha) {
  const d = Math.round((fecha - hoyCero()) / DIA);
  return d === 0 ? "Es hoy" : d === 1 ? "Falta 1 día" : `Faltan ${d} días`;
}
function dibujarEstado() {
  const filas = [];
  const hoy = semanaDeHoy();
  const inicio = fechasDe(1).inicio;
  if (hoy) {
    const { hechas, total } = cuenta(hoy);
    filas.push([`Semana ${hoy}`, `${hechas} de ${total} casillas marcadas`, "soc"]);
  } else if (hoyCero() < inicio) {
    filas.push([`Empieza el ${diaMes(inicio)}`, faltan(inicio), "soc"]);
  }
  // Las semanas cuya nota menciona "prueba" tienen pruebas el sábado.
  const prueba = datos.semanas
    .filter((s) => /prueba/i.test(s.nota || ""))
    .map((s) => { const f = fechasDe(s.numero).inicio; return new Date(f.getFullYear(), f.getMonth(), f.getDate() + 5); })
    .find((f) => f >= hoyCero());
  if (prueba) filas.push([`Próxima prueba, ${diaMes(prueba)}`, faltan(prueba), "prueba"]);
  $("estado").hidden = !filas.length;
  $("estado").replaceChildren(...filas.map(([titulo, texto, icono]) => {
    const li = crear("li");
    const caja = crear("div");
    caja.append(crear("strong", "", titulo), crear("span", "", texto));
    li.append(hexagono(icono), caja);
    return li;
  }));
}

// Curva suave que pasa por todos los puntos
function curva(p) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}
// La línea son los minutos de running del plan. Las columnas son tus casillas.
function dibujarGrafica() {
  const caja = $("grafica");
  const W = caja.clientWidth, H = caja.clientHeight;
  if (!W || !H) return;
  const N = datos.semanas.length;
  const min = datos.semanas.map((s) => {
    const t = s.tareas.map((x) => /^Correr (\d+)/.exec(x)).find(Boolean);
    return t ? Number(t[1]) : 0;
  });
  const tope = Math.max(...min, 1);
  const izq = 8, der = 14, piso = H - 26;
  const paso = (W - izq - der) / (N - 1);
  const x = (n) => izq + (n - 1) * paso;
  const y = (m) => H * 0.7 - (m / tope) * H * 0.53;
  const p = min.map((m, i) => [x(i + 1), y(m)]);
  const altura = (px) => {               // altura de la línea en cualquier punto
    const i = Math.min(Math.max((px - izq) / paso, 0), N - 1.001), k = Math.floor(i);
    return p[k][1] + (p[k + 1][1] - p[k][1]) * (i - k);
  };
  const svg = trazo("svg", {
    viewBox: `0 0 ${W} ${H}`, role: "img",
    "aria-label": `Plan del año: running de ${min[0]} a ${tope} minutos por semana. Semana elegida: ${actual}, ${min[actual - 1]} minutos.`,
  });
  svg.innerHTML = `<defs>
    <linearGradient id="g-barra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2cc4e4" stop-opacity=".6"/><stop offset="1" stop-color="#2cc4e4" stop-opacity="0"/></linearGradient>
    <linearGradient id="g-linea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#1b8ba6"/><stop offset=".55" stop-color="#5fdcf5"/><stop offset="1" stop-color="#d9faff"/></linearGradient>
    <radialGradient id="g-foco"><stop offset="0" stop-color="#eafdff"/><stop offset=".18" stop-color="#7fe7fb" stop-opacity=".75"/><stop offset="1" stop-color="#2cc4e4" stop-opacity="0"/></radialGradient>
    <filter id="f-luz" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="f-luz2" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>`;
  const g = (o) => { const e = trazo("g", o); svg.append(e); return e; };

  // Líneas guía punteadas
  const guias = g({ stroke: "#2cc4e4", "stroke-opacity": ".16", "stroke-dasharray": "1 7", "stroke-linecap": "round", "stroke-width": "1.5" });
  for (let k = 0; k < 4; k++) guias.append(trazo("path", { d: `M0 ${H * (0.16 + k * 0.16)}H${W}` }));

  // Barras finas bajo la línea
  const barras = g({ fill: "url(#g-barra)" });
  const sep = W < 640 ? 5 : 6.5;
  for (let px = izq, i = 0; px < W - der; px += sep, i++) {
    const alto = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61));
    const y0 = altura(px) + 6, largo = (piso - 62 - y0) * alto;
    if (largo > 4) barras.append(trazo("rect", { x: px, y: y0, width: 1.8, height: largo, opacity: 0.25 + 0.6 * alto }));
  }

  // Cinta de hilos alrededor de la línea
  const hilos = g({ fill: "none", stroke: "#2cc4e4" });
  for (let k = -5; k <= 5; k++) {
    if (!k) continue;
    const q = p.map(([a, b], i) => [a, b + k * (2 + 7.5 * Math.abs(Math.sin(i * 0.115 + 0.5)))]);
    hilos.append(trazo("path", { d: curva(q), "stroke-opacity": 0.42 - Math.abs(k) * 0.055, "stroke-width": 1 }));
  }
  // Puntos sueltos sobre la cinta
  const puntos = g({ fill: "#8fe9fb" });
  for (let i = 0; i < W / 16; i++) {
    const px = izq + ((i * 97) % (W - izq - der)), r = Math.sin(i * 12.9) * 0.5 + 0.5;
    puntos.append(trazo("circle", { cx: px, cy: altura(px) - 12 - r * H * 0.13, r: 0.7 + r * 1.3, opacity: 0.25 + 0.55 * (1 - r) }));
  }
  // Línea principal con brillo
  const d = curva(p);
  const linea = g({ fill: "none", stroke: "url(#g-linea)", "stroke-linecap": "round" });
  linea.append(
    trazo("path", { d, "stroke-width": 11, opacity: ".55", filter: "url(#f-luz)" }),
    trazo("path", { d, "stroke-width": 4, opacity: ".8", filter: "url(#f-luz2)" }),
    trazo("path", { d, "stroke-width": 2 }),
    trazo("path", { d, class: "corriente", pathLength: 1000, stroke: "#eafdff", "stroke-width": 7, "stroke-dasharray": "34 966", filter: "url(#f-luz2)" })
  );

  // Columnas de casillas: un segmento por casilla, encendido si está marcada
  const columnas = g({});
  const ancho = Math.min(paso * 0.62, 11);
  datos.semanas.forEach((s) => {
    const { hechas, total } = cuenta(s.numero);
    for (let k = 0; k < total; k++) {
      columnas.append(trazo("rect", {
        x: x(s.numero) - ancho / 2, y: piso - 8 - k * 8, width: ancho, height: 5, rx: 1,
        fill: k < hechas ? "#5fe3fb" : s.numero === actual ? "#1f6d80" : "#143039",
      }));
    }
  });
  const marcas = [...new Set([1, 13, 26, 39, N])];
  marcas.forEach((n) => svg.append(trazo("text", {
    x: x(n), y: H - 5, "text-anchor": n === 1 ? "start" : n === N ? "end" : "middle",
  }, `S${n}`)));

  // Foco sobre la semana elegida
  const [fx, fy] = p[actual - 1];
  const foco = g({});
  // La etiqueta va en un recuadro, por encima de la línea en ese tramo
  const anchoCaja = 148, altoCaja = 48;
  const cajaX = Math.min(Math.max(fx - anchoCaja / 2, 0), W - anchoCaja);
  let techo = fy;
  for (let px = cajaX; px <= cajaX + anchoCaja; px += 6) techo = Math.min(techo, altura(px));
  const cajaY = Math.max(techo - altoCaja - 24, 0);
  foco.append(
    trazo("path", { d: `M${fx} ${cajaY + altoCaja}V${piso}`, stroke: "#a9f1ff", "stroke-opacity": ".5", "stroke-dasharray": "2 4" }),
    trazo("ellipse", { cx: fx, cy: fy, rx: Math.min(120, W / 4), ry: 5, fill: "url(#g-foco)", opacity: ".9" }),
    trazo("circle", { cx: fx, cy: fy, r: 24, fill: "url(#g-foco)" }),
    trazo("circle", { cx: fx, cy: fy, r: 3.5, fill: "#fff" }),
    trazo("rect", { x: cajaX, y: cajaY, width: anchoCaja, height: altoCaja, rx: 4, fill: "#07141a", "fill-opacity": ".94", stroke: "#2cc4e4", "stroke-opacity": ".7" }),
    trazo("text", { class: "marca-semana", x: cajaX + 12, y: cajaY + 20 }, `Semana ${actual}`),
    trazo("text", { x: cajaX + 12, y: cajaY + 38 }, `${min[actual - 1]} min de running`)
  );
  caja.replaceChildren(svg);
}

// ---------- Dibujar la página ----------
function dibujarMapa() {
  const mapa = $("mapa");
  mapa.replaceChildren();
  const hoy = semanaDeHoy();
  for (let i = 0; i < datos.bloques.length; i += 2) {
    const fila = crear("div", "trimestre");
    datos.bloques.slice(i, i + 2).forEach((b, j, par) => {
      const siguiente = datos.bloques[i + j + 1];
      const limite = siguiente ? siguiente.desde - 1 : datos.semanas.length;
      const grupo = crear("div", limite > b.hasta ? "grupo con-puente" : "grupo");
      grupo.append(crear("p", "", limite > b.hasta ? `${b.nombre} y puente` : b.nombre));
      const puertos = crear("div", "puertos");
      for (let n = b.desde; n <= limite; n++) {
        const [color, estado] = luz(n);
        const boton = crear("button", "puerto", n);
        boton.type = "button";
        if (n > b.hasta) boton.classList.add("puente");
        if (n === hoy) boton.classList.add("hoy");
        boton.setAttribute("aria-pressed", n === actual);
        boton.setAttribute("aria-label", `Semana ${n}, ${estado}, ${cuenta(n).pct} %`);
        boton.title = `Semana ${n}: ${cuenta(n).pct} %`;
        boton.append(crear("i", `luz ${color}`));
        boton.addEventListener("click", () => irA(n));
        puertos.append(boton);
      }
      grupo.append(puertos);
      fila.append(grupo);
    });
    mapa.append(fila);
  }
  const total = datos.semanas.reduce((s, x) => s + x.tareas.length, 0);
  const hechas = datos.semanas.reduce((s, x) => s + cuenta(x.numero).hechas, 0);
  const verdes = datos.semanas.filter((x) => cuenta(x.numero).pct >= datos.meta_semanal).length;
  $("resumen-anual").textContent =
    `${hechas} de ${total} casillas. ${verdes} de ${datos.semanas.length} semanas cumplidas.`;
}

function casilla(texto, marcada, alCambiar, conIcono) {
  const li = crear("li");
  const label = crear("label");
  const input = crear("input");
  input.type = "checkbox";
  input.checked = marcada;
  input.addEventListener("change", () => alCambiar(input.checked));
  const cuerpo = crear("span", "texto");
  const corte = texto.indexOf(": ");
  if (conIcono && corte > 0 && corte < 32) {
    cuerpo.append(crear("b", "", texto.slice(0, corte)), crear("br"), texto.slice(corte + 2, corte + 3).toUpperCase() + texto.slice(corte + 3));
  } else cuerpo.textContent = texto;
  label.append(input);
  if (conIcono) label.append(hexagono(texto));
  label.append(cuerpo);
  li.append(label);
  return li;
}

function dibujarConteo() {
  const { hechas, total, pct } = cuenta(actual);
  $("porcentaje").textContent = `${pct} %`;
  $("conteo").textContent = `${hechas} de ${total} casillas. Meta: ${datos.meta_semanal} %.`;
  $("medidor").setAttribute("stroke-dasharray", `${pct} 100`);
  $("medidor").style.visibility = pct ? "visible" : "hidden";
  $("medidor").classList.toggle("cumplida", pct >= datos.meta_semanal);
}

function dibujarSemana() {
  const s = semana(actual);
  $("t-semana").textContent = `Semana ${actual}`;
  $("fechas").textContent = textoFechas(actual);
  $("nota").textContent = s.nota || "";
  $("nota").hidden = !s.nota;
  $("anterior").disabled = actual === 1;
  $("siguiente").disabled = actual === datos.semanas.length;
  $("tareas").replaceChildren(...s.tareas.map((t) =>
    casilla(t, !!avance.hechas[llave(actual, t)], (si) => {
      if (si) avance.hechas[llave(actual, t)] = true;
      else delete avance.hechas[llave(actual, t)];
      guardarAvance();
      dibujarConteo();
      dibujarMapa();
      dibujarEstado();
      dibujarGrafica();
    }, true)
  ));
  dibujarConteo();
}

function dibujarBloque() {
  const b = bloqueDe(actual);
  const metas = b ? b.metas : [datos.puentes];
  $("t-bloque").textContent = b ? `Metas del ${b.nombre.toLowerCase()}` : "Meta de la semana puente";
  $("al-cerrar").textContent = b ? b.al_cerrar : "Repite pruebas pendientes, descansa y elige el siguiente trimestre.";
  const campos = [
    ["Objetivo", "objetivo"], ["Cada semana", "cada_semana"], ["Recursos gratis", "recursos"],
    ["Prueba", "prueba"], ["Criterio de avance", "criterio"], ["Si no lo paso", "si_no_paso"],
  ];
  const piezas = [];
  metas.forEach((m, i) => {
    const abierta = i === metaAbierta || metas.length === 1;
    const [corto, largo] = m.nombre.split(/: (.+)/);
    const tarjeta = crear("article", abierta ? "tarjeta panel abierta" : "tarjeta panel");
    const titulo = crear("h3");
    const boton = crear("button", "", corto);
    boton.type = "button";
    boton.setAttribute("aria-expanded", abierta);
    boton.addEventListener("click", () => {
      metaAbierta = abierta ? -1 : i;
      dibujarBloque();
      $("metas").querySelectorAll(".tarjeta button")[i].focus({ preventScroll: true });
    });
    titulo.append(boton);
    tarjeta.append(
      hexagono(m.nombre), titulo,
      crear("small", "", m.tipo === "puentes" ? "Semanas puente" : m.tipo === "prioritaria" ? "Prioritaria" : "Mantenimiento"),
      crear("p", "", largo ? largo[0].toUpperCase() + largo.slice(1) : m.objetivo)
    );
    piezas.push(tarjeta);
    if (!abierta) return;
    const detalle = crear("div", "detalle panel");
    const lista = crear("dl");
    const fila = (t, texto, clase) => {
      const div = crear("div", clase);
      div.append(crear("dt", "", t), crear("dd", "", texto));
      lista.append(div);
    };
    campos.forEach(([t, clave]) => { if (m[clave]) fila(t, m[clave]); });
    (m.notas || []).forEach((n) => {
      const [t, resto] = n.split(/: (.+)/);
      if (resto && t.length < 40) fila(t, resto[0].toUpperCase() + resto.slice(1), "ancho");
      else fila("Ten en cuenta", n, "ancho");
    });
    detalle.append(lista);
    piezas.push(detalle);
  });
  $("metas").classList.toggle("una", metas.length === 1);
  $("metas").replaceChildren(...piezas);
}

function dibujarRevision() {
  const r = (avance.revision[actual] = avance.revision[actual] || { marcas: {} });
  r.marcas = r.marcas || {};
  $("t-revision").textContent = `Revisión dominical de la semana ${actual}`;
  $("revision").replaceChildren(...datos.revision_dominical.map((t) =>
    casilla(t, !!r.marcas[t], (si) => {
      if (si) r.marcas[t] = true; else delete r.marcas[t];
      guardarAvance();
    })
  ));
  document.querySelectorAll("[data-campo]").forEach((c) => {
    c.value = r[c.dataset.campo] || "";
    c.oninput = () => { r[c.dataset.campo] = c.value; guardarAvance(); };
  });
}

function dibujarTodo() {
  dibujarEstado();
  dibujarGrafica();
  dibujarMapa();
  dibujarSemana();
  dibujarBloque();
  dibujarRevision();
}
function irA(n) {
  actual = Math.min(Math.max(n, 1), datos.semanas.length);
  dibujarTodo();
}

// ---------- Copia de seguridad ----------
function descargarCopia() {
  const archivo = new Blob([JSON.stringify(avance, null, 2)], { type: "application/json" });
  const enlace = crear("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "mi-avance-2027.json";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
  $("estado-copia").textContent = "Copia descargada. No la subas a GitHub: contiene tus notas.";
}
async function cargarCopia(evento) {
  const archivo = evento.target.files[0];
  evento.target.value = "";
  if (!archivo) return;
  try {
    const copia = JSON.parse(await archivo.text());
    if (!copia.hechas) throw new Error("formato");
    if (!confirm("Esto reemplaza el avance guardado en este navegador. ¿Continuar?")) return;
    avance = { revision: {}, ...copia };
    guardarAvance();
    dibujarTodo();
    $("estado-copia").textContent = "Copia cargada.";
  } catch (e) {
    $("estado-copia").textContent = "Ese archivo no es una copia de avance. Busca mi-avance-2027.json.";
  }
}

// ---------- Inicio ----------
// Si data.json tiene un error de comas o comillas, dice en qué línea buscar.
function leerDatos(texto) {
  try {
    return JSON.parse(texto);
  } catch (e) {
    const pos = /position (\d+)/.exec(e.message);
    const lin = /line (\d+)/.exec(e.message);
    const linea = lin ? Number(lin[1]) : pos ? texto.slice(0, Number(pos[1])).split("\n").length : null;
    const donde = linea ? `cerca de la línea ${linea}` : "en alguna línea que cambiaste";
    throw new Error(`Hay un error en data.json ${donde}.\nRevisa que no falte una coma o una comilla ahí o en la línea anterior.`);
  }
}
async function iniciar() {
  leerAvance();
  try {
    const respuesta = await fetch(`data.json?v=${Date.now()}`);
    if (!respuesta.ok) throw new Error("No encontré data.json. Debe estar en la misma carpeta que index.html.");
    datos = leerDatos(await respuesta.text());
  } catch (e) {
    avisar(location.protocol === "file:"
      ? "Abriste el archivo desde tu computador y el navegador no deja leer data.json así.\nPublícalo en GitHub Pages y abre la dirección que termina en github.io."
      : e.message);
    document.querySelectorAll("main, .portada, .enlaces, #ir-hoy").forEach((s) => { s.style.display = "none"; });
    return;
  }
  document.title = datos.titulo;
  $("titulo").textContent = datos.titulo;
  $("anterior").addEventListener("click", () => irA(actual - 1));
  $("siguiente").addEventListener("click", () => irA(actual + 1));
  $("ir-hoy").addEventListener("click", () => {
    irA(semanaDeHoy() || 1);
    $("semana").scrollIntoView();
  });
  $("descargar").addEventListener("click", descargarCopia);
  $("cargar").addEventListener("change", cargarCopia);
  irA(semanaDeHoy() || 1);
  new ResizeObserver(dibujarGrafica).observe($("grafica"));
}
iniciar();
