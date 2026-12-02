const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { responderRecados } = require("./recados-api.js");

const archivos = new Set(["/proyecto1.html", "/Color.css", "/Botones.js", "/recados.txt"]);

const server = http.createServer((peticion, respuesta) => {
  const ruta = peticion.url.split("?", 1)[0];
  if (ruta === "/api/recados" || ruta.startsWith("/api/recados/")) {
    responderRecados(peticion, respuesta, ruta);
    return;
  }

  const archivo = ruta === "/" ? "/proyecto1.html" : ruta;
  if (!archivos.has(archivo) || !["GET", "HEAD"].includes(peticion.method)) {
    respuesta.writeHead(404).end("No encontrado");
    return;
  }

  const ubicacion = path.join(__dirname, archivo.slice(1));
  fs.readFile(ubicacion, (error, contenido) => {
    if (error) {
      respuesta.writeHead(500).end("No se pudo cargar el archivo");
      return;
    }

    const tipos = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8"
    };
    respuesta.writeHead(200, { "Content-Type": tipos[path.extname(ubicacion)] });
    respuesta.end(contenido);
  });
});

server.listen(3000, "127.0.0.1", () => {
  console.log("Servidor listo en http://localhost:3000");
});
