const http = require("http");
const fs = require("fs");
const path = require("path");
const { conRutasDelMuro } = require("./recados-api");

const server = http.createServer(conRutasDelMuro((peticion, respuesta, ruta) => {
  const archivo = ruta === "/" ? "/proyecto1.html" : ruta;
  const ubicacion = path.join(__dirname, archivo);

  fs.readFile(ubicacion, (error, contenido) => {
    if (error) {
      respuesta.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      respuesta.end("No encontrado");
      return;
    }

    const extension = path.extname(ubicacion);
    const tipos = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8"
    };

    respuesta.writeHead(200, { "Content-Type": tipos[extension] || "application/octet-stream" });
    respuesta.end(contenido);
  });
}));

server.listen(3000, "127.0.0.1", () => {
  console.log("Servidor listo en http://localhost:3000");
});
