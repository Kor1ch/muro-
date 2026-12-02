const { readFile, writeFile, rename } = require("node:fs/promises");
const { randomUUID } = require("node:crypto");
const { join } = require("node:path");

const archivoRecados = join(__dirname, "recados-local.json");
const colores = ["#f3e58f", "#cdeef2", "#d8f0d2", "#f5d5e0"];
const iniciales = [
  { id: "ana", nombre: "Ana", texto: "¿Alguien tiene los apuntes de ayer?", color: colores[0] },
  { id: "luis", nombre: "Luis", texto: "El viernes hay torneo de futbol", color: colores[1] },
  { id: "nico", nombre: "Nico", texto: "¡Ya aprendí a usar la terminal!", color: colores[2] }
];

async function cargarRecados() {
  try {
    return JSON.parse(await readFile(archivoRecados, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return iniciales;
    throw error;
  }
}

let turno = Promise.resolve();

function cambiarRecados(actualizar) {
  const cambio = turno.then(async () => {
    const actuales = await cargarRecados();
    const nuevos = actualizar(actuales);
    if (nuevos === actuales) return false;

    const temporal = archivoRecados + ".tmp";
    await writeFile(temporal, JSON.stringify(nuevos, null, 2), "utf8");
    await rename(temporal, archivoRecados);
    return true;
  });
  turno = cambio.catch(() => {});
  return cambio;
}

function enviarJson(respuesta, estado, datos) {
  respuesta.writeHead(estado, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  }).end(JSON.stringify(datos));
}

async function leerRecado(peticion) {
  if (peticion.headers["content-type"] !== "application/json") return null;

  let cuerpo = "";
  peticion.setEncoding("utf8");
  for await (const parte of peticion) {
    if (cuerpo.length <= 4096) cuerpo += parte.slice(0, 4097 - cuerpo.length);
  }
  if (cuerpo.length > 4096) return null;

  try {
    const datos = JSON.parse(cuerpo);
    const nombre = typeof datos?.nombre === "string" ? datos.nombre.trim() : "";
    const texto = typeof datos?.texto === "string" ? datos.texto.trim() : "";
    if (!nombre || !texto || nombre.length > 100 || texto.length > 500) return null;
    return { id: randomUUID(), nombre, texto, color: colores[Math.floor(Math.random() * colores.length)] };
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

async function atenderRecados(peticion, respuesta, ruta) {
  const metodo = peticion.method;

  if (ruta === "/api/recados" && metodo === "GET") {
    await turno;
    enviarJson(respuesta, 200, await cargarRecados());
    return true;
  }

  if (ruta === "/api/recados" && metodo === "POST") {
    const recado = await leerRecado(peticion);
    if (!recado) {
      enviarJson(respuesta, 400, { error: "Escribe un nombre de hasta 100 caracteres y un recado de hasta 500." });
      return true;
    }
    await cambiarRecados(recados => [...recados, recado]);
    enviarJson(respuesta, 201, recado);
    return true;
  }

  if (metodo === "DELETE" && ruta.startsWith("/api/recados/")) {
    const id = ruta.slice("/api/recados/".length);
    const borrado = await cambiarRecados(recados =>
      recados.some(recado => recado.id === id)
        ? recados.filter(recado => recado.id !== id)
        : recados
    );
    if (borrado) respuesta.writeHead(204).end();
    else enviarJson(respuesta, 404, { error: "El recado ya no está en el muro." });
    return true;
  }

  return false;
}

async function responderRecados(peticion, respuesta, ruta) {
  try {
    if (!await atenderRecados(peticion, respuesta, ruta)) {
      enviarJson(respuesta, 404, { error: "No encontrado" });
    }
  } catch (error) {
    console.error(error);
    if (respuesta.headersSent) respuesta.end();
    else enviarJson(respuesta, 500, { error: "No se pudo completar la operación." });
  }
}

const rutasPublicas = new Set(["/", "/proyecto1.html", "/Color.css", "/Botones.js", "/recados.txt"]);

function conRutasDelMuro(servirArchivo) {
  return (peticion, respuesta) => {
    const ruta = peticion.url.split("?", 1)[0];
    if (ruta === "/api/recados" || ruta.startsWith("/api/recados/")) {
      responderRecados(peticion, respuesta, ruta);
      return;
    }

    if (!rutasPublicas.has(ruta) || !["GET", "HEAD"].includes(peticion.method)) {
      respuesta.writeHead(404).end("No encontrado");
      return;
    }
    servirArchivo(peticion, respuesta, ruta);
  };
}

module.exports = { conRutasDelMuro };
