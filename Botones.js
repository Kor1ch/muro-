const lista = document.getElementById("lista");
const publicar = document.getElementById("publicar");

function agregarRecado(texto) {
  const nota = document.createElement("li");
  nota.textContent = texto;
  lista.append(nota);
}

publicar.addEventListener("click", () => {
  const nombre = prompt("Escribe tu nombre")?.trim();
  if (!nombre) return;

  const recado = prompt("Escribe tu recado")?.trim();
  if (recado) agregarRecado(nombre + ": " + recado);
});
