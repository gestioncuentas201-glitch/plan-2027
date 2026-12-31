// No necesitas editar este archivo. Cambia el contenido en data.json.
// Tu avance se guarda en el navegador (localStorage), nunca en GitHub.

const CLAVE = "plan-2027";
const $ = (id) => document.getElementById(id);
let datos;
let actual = 1;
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

function casilla(texto, marcada, alCambiar) {
  const li = crear("li");
  const label = crear("label");
  const input = crear("input");
  input.type = "checkbox";
  input.checked = marcada;
  input.addEventListener("change", () => alCambiar(input.checked));
  label.append(input, crear("span", "", texto));
  li.append(label);
  return li;
}

function dibujarConteo() {
  const { hechas, total, pct } = cuenta(actual);
  $("conteo").textContent = `${hechas} de ${total} casillas, ${pct} %. Meta: ${datos.meta_semanal} %.`;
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
    })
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
  $("metas").replaceChildren(...metas.map((m) => {
    const caja = crear("details");
    const cabeza = crear("summary");
    cabeza.append(crear("h3", "", m.nombre));
    if (m.tipo !== "puentes") cabeza.append(crear("small", "", m.tipo));
    const lista = crear("dl");
    campos.forEach(([titulo, clave]) => {
      if (m[clave]) lista.append(crear("dt", "", titulo), crear("dd", "", m[clave]));
    });
    (m.notas || []).forEach((n) => lista.append(crear("dt", "", "Ten en cuenta"), crear("dd", "", n)));
    caja.append(cabeza, lista);
    return caja;
  }));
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
    document.querySelectorAll("main > section").forEach((s) => { s.hidden = true; });
    return;
  }
  document.title = datos.titulo;
  $("titulo").textContent = datos.titulo;
  $("anterior").addEventListener("click", () => irA(actual - 1));
  $("siguiente").addEventListener("click", () => irA(actual + 1));
  $("descargar").addEventListener("click", descargarCopia);
  $("cargar").addEventListener("change", cargarCopia);
  irA(semanaDeHoy() || 1);
}
iniciar();
