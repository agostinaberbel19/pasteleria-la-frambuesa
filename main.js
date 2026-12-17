const PRODUCTOS = {
  "torta-cumpleanos": { nombre: "Torta de cumpleaños clásica", precio: 42000 },
  "torta-personalizada": { nombre: "Torta de cumpleaños personalizada", precio: 68000 },
  "tarta-cabsha": { nombre: "Tarta Cabsha", precio: 26000 },
  "tarta-ricota": { nombre: "Tarta de ricota", precio: 24000 },
  "lemon-pie": { nombre: "Lemon pie", precio: 25000 },
  "tarta-frutilla": { nombre: "Tarta de frutilla", precio: 28000 },
  "chocotorta": { nombre: "Chocotorta", precio: 40000 },
  "red-velvet": { nombre: "Torta Red Velvet", precio: 46000 },
  "miga-jamon-queso": { nombre: "Sándwiches de miga de jamón y queso", precio: 21000 },
  "miga-queso-salame": { nombre: "Sándwiches de miga de queso y salame", precio: 22500 },
  "chipa": { nombre: "Chipá", precio: 9500 },
  "bocaditos-hojaldre": { nombre: "Bocaditos de hojaldre", precio: 14000 },
  "pionono-salado": { nombre: "Pionono salado", precio: 18000 }
};

// ===== Variables =====
let pedido = [];   // lista de productos que el cliente va agregando

const form = document.getElementById("form-pedido");
const inputNombre = document.getElementById("nombre");
const selectProducto = document.getElementById("producto");
const inputCantidad = document.getElementById("cantidad");
const inputDetalle = document.getElementById("detalle");
const checkHoy = document.getElementById("hoy");
const mensaje = document.getElementById("mensaje");
const tablaCuerpo = document.getElementById("tabla-cuerpo");
const boletaResumen = document.getElementById("boleta-resumen");

// ===== Funciones de apoyo =====

// Convierte 42000 en "$42.000"
function formatearPrecio(numero) {
  return "$" + numero.toLocaleString("es-AR");
}

// Borra caracteres especiales: deja solo letras, números y espacios
function cleanInputString(texto) {
  return texto.replace(/[^a-zA-Z0-9áéíóúñü\s]/gi, "").trim();
}

function mostrarError(texto) {
  mensaje.textContent = texto;
  mensaje.className = "error";
}

function mostrarExito(texto) {
  mensaje.textContent = texto;
  mensaje.className = "exito";
}

// Suma el precio de todos los productos del pedido usando for...of
function calcularTotal() {
  let total = 0;
  for (const item of pedido) {
    total += PRODUCTOS[item.id].precio * item.cantidad;
  }
  return total;
}

// ===== Pedido =====

// Agrega un producto (si ya estaba igual, solo suma la cantidad)
function agregarItem(id, cantidad, detalle = "", hoy = false) {
  const igual = pedido.find((i) => i.id === id && i.detalle === detalle && i.hoy === hoy);
  if (igual) {
    igual.cantidad += cantidad;
  } else {
    pedido.push({ id, cantidad, detalle, hoy });
  }
  mostrarPedido();
}

// Dibuja la tabla y actualiza el total
function mostrarPedido() {
  mensaje.textContent = "";
  tablaCuerpo.innerHTML = "";

  if (pedido.length === 0) {
    tablaCuerpo.innerHTML = '<tr><td colspan="5">Todavía no agregaste productos.</td></tr>';
    boletaResumen.classList.add("hide");
  } else {
    boletaResumen.classList.remove("hide");
  }

  pedido.forEach((item, posicion) => {
    const producto = PRODUCTOS[item.id];
    let notas = item.detalle;
    if (item.hoy) {
      notas = notas ? notas + ", para hoy" : "Para hoy";
    }

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${producto.nombre}<small>${notas}</small></td>
      <td>${item.cantidad}</td>
      <td>${formatearPrecio(producto.precio)}</td>
      <td>${formatearPrecio(producto.precio * item.cantidad)}</td>
      <td><button type="button" class="btn btn-eliminar">Eliminar</button></td>`;

    // Botón Eliminar: saca este producto de la lista
    fila.querySelector("button").addEventListener("click", () => {
      pedido.splice(posicion, 1);
      mostrarPedido();
    });

    tablaCuerpo.appendChild(fila);
  });

  const total = calcularTotal();
  const celdaTotal = document.getElementById("total");
  celdaTotal.textContent = formatearPrecio(total);
  celdaTotal.className = total > 0 ? "positivo" : "negativo"; // verde o rojo
  document.getElementById("carrito-total").textContent = formatearPrecio(total);
}

// ===== Eventos =====

// Botón "Agregar al pedido" (envío del formulario)
form.addEventListener("submit", (e) => {
  e.preventDefault(); // evita que la página se recargue

  const id = selectProducto.value;
  const cantidad = Number(inputCantidad.value);

  if (id === "") {
    mostrarError("Elegí un producto de la lista.");
    return;
  }
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) {
    mostrarError("La cantidad debe ser un número entero entre 1 y 20.");
    return;
  }

  agregarItem(id, cantidad, cleanInputString(inputDetalle.value), checkHoy.checked);

  selectProducto.value = "";
  inputCantidad.value = 1;
  inputDetalle.value = "";
  checkHoy.checked = false;
});

// Botón "Calcular total"
document.getElementById("btn-calcular").addEventListener("click", () => {
  const nombre = cleanInputString(inputNombre.value);

  if (pedido.length === 0) {
    mostrarError("Agregá al menos un producto.");
    return;
  }
  if (nombre === "") {
    mostrarError("Escribí tu nombre.");
    return;
  }

  boletaResumen.classList.remove("hide");
  mostrarExito("¡Gracias, " + nombre + "! Tu pedido suma " + formatearPrecio(calcularTotal()) + ".");
});

// Botón "Vaciar pedido"
document.getElementById("btn-limpiar").addEventListener("click", () => {
  pedido = [];
  form.reset();
  document.getElementById("cliente").textContent = "Sin nombre";
  mostrarPedido();
});

// El nombre aparece en el resumen mientras se escribe
inputNombre.addEventListener("input", () => {
  document.getElementById("cliente").textContent = cleanInputString(inputNombre.value) || "Sin nombre";
});

// Botones "Agregar" de cada producto: suman 1 unidad
document.querySelectorAll(".producto button").forEach((boton) => {
  boton.addEventListener("click", () => {
    agregarItem(boton.dataset.id, 1);
  });
});

// Al abrir la página: fecha de hoy y tabla vacía (oculta)
document.getElementById("fecha").textContent = new Date().toLocaleDateString("es-AR");
mostrarPedido();