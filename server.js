const http = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { atenderRecados } = require("./recados-api.js");

const puerto = 3000;
const archivos = new Map([
  ["/proyecto1.html", "text/html; charset=utf-8"],
  ["/Color.css", "text/css; charset=utf-8"],
  ["/Botones.js", "text/javascript; charset=utf-8"],
  ["/recados.txt", "text/plain; charset=utf-8"]
]);

const server = http.createServer(async (peticion, respuesta) => {
  const ruta = peticion.url.split("?", 1)[0];

  try {
    if (await atenderRecados(peticion, respuesta, ruta)) return;

    const archivo = ruta === "/" ? "/proyecto1.html" : ruta;
    const tipo = archivos.get(archivo);
    if (!tipo || (peticion.method !== "GET" && peticion.method !== "HEAD")) {
      respuesta.writeHead(404).end("No encontrado");
      return;
    }

    const contenido = await readFile(join(__dirname, archivo.slice(1)));
    respuesta.writeHead(200, { "Content-Type": tipo }).end(contenido);
  } catch (error) {
    console.error(error);
    if (respuesta.headersSent) {
      respuesta.end();
      return;
    }
    respuesta.writeHead(500, { "Content-Type": "application/json; charset=utf-8" })
      .end(JSON.stringify({ error: "No se pudo completar la operación." }));
  }
});

server.listen(puerto, "127.0.0.1", () => {
  console.log("Servidor listo en http://localhost:" + puerto);
});
