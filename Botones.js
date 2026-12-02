const lista = document.getElementById("lista");
const publicar = document.getElementById("publicar");

function agregarBotonEliminar(nota) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = "Eliminar";
  boton.addEventListener("click", () => nota.remove());
  nota.append(" ", boton);
}

function agregarRecado(texto) {
  const nota = document.createElement("li");
  nota.textContent = texto;
  agregarBotonEliminar(nota);
  lista.append(nota);
}

publicar.addEventListener("click", () => {
  const nombre = prompt("Escribe tu nombre")?.trim();
  if (!nombre) return;

  const recado = prompt("Escribe tu recado")?.trim();
  if (recado) agregarRecado(nombre + ": " + recado);
});

async function cargarRecados() {
  if (location.protocol === "file:") return;

  publicar.disabled = true;
  try {
    const respuesta = await fetch("/recados");
    if (!respuesta.ok) return;

    const recados = await respuesta.json();
    lista.replaceChildren();
    recados.forEach(agregarRecado);
  } catch (error) {
    console.error("No se pudieron cargar los recados.", error);
  } finally {
    publicar.disabled = false;
  }
}

for (const nota of lista.children) agregarBotonEliminar(nota);

cargarRecados();
