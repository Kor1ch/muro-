const colores = ["#f3e58f", "#cdeef2", "#d8f0d2", "#f5d5e0"];
const lista = document.getElementById("lista");
const boton = document.getElementById("publicar-recado");

function girarRecado(tarjeta) {
  const grados = 165 + Math.floor(Math.random() * 31);
  tarjeta.style.transform = "rotate(" + grados + "deg)";
}

for (const tarjeta of lista.children) {
  girarRecado(tarjeta);
}


function publicarRecado() {
  const nombre = prompt("Escribe tu nombre")?.trim();
  if (!nombre) return;

  const texto = prompt("Escribe tu recado")?.trim();
  if (!texto) return;

  const tarjeta = document.createElement("li");
  tarjeta.style.backgroundColor = colores[Math.floor(Math.random() * colores.length)];
  const autor = document.createElement("b");
  const mensaje = document.createElement("span");

  autor.textContent = nombre + ":";
  mensaje.textContent = texto;
  tarjeta.append(autor, " ", mensaje);
  girarRecado(tarjeta);
  lista.append(tarjeta);
}

boton.addEventListener("click", publicarRecado);
