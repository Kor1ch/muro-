const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

const tipos = new Map([
  ["proyecto1.html", "text/html; charset=utf-8"],
  ["Color.css", "text/css; charset=utf-8"],
  ["Botones.js", "text/javascript; charset=utf-8"],
  ["recados.txt", "text/plain; charset=utf-8"]
]);

createServer(async (peticion, respuesta) => {
  const ruta = peticion.url.split("?")[0];
  const archivo = ruta === "/" ? "proyecto1.html" : ruta.slice(1);
  const tipo = tipos.get(archivo);

  if (!tipo) {
    respuesta.writeHead(404).end("No encontrado");
    return;
  }

  try {
    const contenido = await readFile(join(__dirname, archivo));
    respuesta.writeHead(200, { "Content-Type": tipo }).end(contenido);
  } catch {
    respuesta.writeHead(500).end("No se pudo cargar el archivo");
  }
}).listen(3000, "127.0.0.1");
