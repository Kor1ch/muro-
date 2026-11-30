const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const files = new Map([
  ["/", ["proyecto1.html", "text/html; charset=utf-8"]],
  ["/proyecto1.html", ["proyecto1.html", "text/html; charset=utf-8"]],
  ["/Color.css", ["Color.css", "text/css; charset=utf-8"]],
  ["/recados.txt", ["recados.txt", "text/plain; charset=utf-8"]]
]);

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end();
    return;
  }

  const route = req.url.split("?", 1)[0];
  const file = files.get(route);
  if (!file) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("No encontrado");
    return;
  }

  const [filename, contentType] = file;
  try {
    const content = await fs.readFile(path.join(__dirname, filename));
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": content.length
    });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    console.error("No se pudo leer " + filename, error);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("No se pudo cargar el archivo");
  }
});

server.listen(3000, "127.0.0.1", () => {
  console.log("Servidor listo en http://localhost:3000/");
});
