const express = require("express");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const app = express();
const puerto = 3000;

app.get("/", (peticion, respuesta) => {
  respuesta.sendFile(path.join(__dirname, "proyecto1.html"));
});

for (const archivo of ["proyecto1.html", "Color.css", "Botones.js"]) {
  app.get("/" + archivo, (peticion, respuesta) => {
    respuesta.sendFile(path.join(__dirname, archivo));
  });
}

app.get("/recados", async (peticion, respuesta) => {
  try {
    const texto = await readFile(path.join(__dirname, "recados.txt"), "utf8");
    const recados = texto.split(/\r?\n/).map(linea => linea.trim()).filter(Boolean);
    respuesta.json(recados);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudieron leer los recados." });
  }
});

app.listen(puerto, "127.0.0.1", error => {
  if (error) throw error;
  console.log("Muro escuchando en http://localhost:" + puerto);
});
