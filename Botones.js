const lista = document.getElementById("lista");
const boton = document.getElementById("publicar-recado");
const aviso = document.getElementById("aviso");
const rutaRecados = "/api/recados";
const angulos = [-4, -3, -2, 2, 3, 4];

async function solicitar(ruta, opciones) {
  const respuesta = await fetch(ruta, opciones);
  if (respuesta.status === 204) return;
  if (!respuesta.ok) {
    const datos = await respuesta.json();
    throw new Error(datos.error);
  }
  return respuesta.json();
}

function mostrarRecado(recado) {
  const tarjeta = document.createElement("li");
  const autor = document.createElement("b");
  const mensaje = document.createElement("span");
  const borrar = document.createElement("button");
  const grados = angulos[Math.floor(Math.random() * angulos.length)];

  tarjeta.style.backgroundColor = recado.color;
  tarjeta.style.transform = "rotate(" + grados + "deg)";
  autor.textContent = recado.nombre + ":";
  mensaje.textContent = recado.texto;
  borrar.type = "button";
  borrar.className = "borrar-recado";
  borrar.textContent = "Borrar";
  borrar.setAttribute("aria-label", "Borrar recado de " + recado.nombre);

  borrar.addEventListener("click", async () => {
    borrar.disabled = true;
    aviso.textContent = "";
    try {
      await solicitar(rutaRecados + "/" + encodeURIComponent(recado.id), { method: "DELETE" });
      tarjeta.remove();
    } catch (error) {
      aviso.textContent = error.message;
      borrar.disabled = false;
    }
  });

  tarjeta.append(autor, mensaje, borrar);
  lista.append(tarjeta);
}

async function publicarRecado() {
  const nombre = prompt("Escribe tu nombre")?.trim();
  if (!nombre) return;

  const texto = prompt("Escribe tu recado")?.trim();
  if (!texto) return;

  boton.disabled = true;
  aviso.textContent = "";
  try {
    const recado = await solicitar(rutaRecados, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, texto })
    });
    mostrarRecado(recado);
  } catch (error) {
    aviso.textContent = error.message;
  } finally {
    boton.disabled = false;
  }
}

boton.addEventListener("click", publicarRecado);
solicitar(rutaRecados).then(recados => {
  recados.forEach(mostrarRecado);
  boton.disabled = false;
}).catch(() => {
  aviso.textContent = "No se pudieron cargar los recados. Recarga la página para reintentar.";
});
