const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

const puerto = 3000;
const direccion = "127.0.0.1";
const portada = "/proyecto1.html";
const tiposDelMuro = new Map([
  [portada, "text/html; charset=utf-8"],
  ["/Color.css", "text/css; charset=utf-8"],
  ["/recados.txt", "text/plain; charset=utf-8"]
]);

async function atenderPeticion(peticion, respuesta) {
  const { method: metodo, url: destino } = peticion;
  if (metodo !== "GET" && metodo !== "HEAD") {
    respuesta.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const ruta = destino.split("?", 1)[0];
  const recurso = ruta === "/" ? portada : ruta;
  const tipo = tiposDelMuro.get(recurso);

  if (!tipo) {
    respuesta.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    respuesta.end("No encontrado");
    return;
  }

  try {
    const datos = await readFile(join(__dirname, recurso.slice(1)));
    respuesta.writeHead(200, {
      "Content-Type": tipo,
      "Content-Length": datos.length
    });
    respuesta.end(metodo === "HEAD" ? undefined : datos);
  } catch (error) {
    console.error("No se pudo leer " + recurso, error);
    respuesta.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    respuesta.end("No se pudo cargar el archivo");
  }
}

createServer(atenderPeticion).listen(puerto, direccion, () => {
  console.log("Muro disponible en http://localhost:" + puerto + "/");
});
