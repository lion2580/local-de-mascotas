// =======================
// CORE / CONFIGURACIÓN
// =======================
const CONFIG = {
  whatsapp: "573116862960",
  nequi: "3116862960"
};

// =======================
// CORE / ESTADO GLOBAL
// =======================
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let tipoEntrega = "";
let metodoPago = "";
let tiendaSeleccionada = "";
let flujoActual = ""; // controla el flujo actual (tienda / domicilio / nequi)

// =======================
// CORE / UTILIDADES
// =======================
function formatearPrecio(num) {
  return "$" + (Number(num) || 0).toLocaleString("es-CO");
}
// =======================
// MODALES / BASE
// =======================
function abrirModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  modal.classList.add("activo");
}

function cerrarModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  modal.classList.remove("activo");
}

// =======================
// MODALES / TIENDA
// =======================
function abrirModalTienda() {
  abrirModal("modalTienda");
}

function cerrarModalTienda() {
  cerrarModal("modalTienda");
}
// =======================
// MODALES / WELCOME
// =======================
function cerrarWelcome(){
  document.getElementById("welcomeModal").style.display = "none";
}
window.addEventListener("load", () => {

  if(localStorage.getItem("bienvenidaVista")){
    document.getElementById("welcomeModal").style.display = "none";
  }

});

function cerrarWelcome(){
  document.getElementById("welcomeModal").style.display = "none";
  localStorage.setItem("bienvenidaVista", "true");
}  
 /* ========================================
   MODAL · IMAGEN (AJUSTADO A TU BOTÓN)
======================================== */

/* ABRIR */
function abrirImagen(btn) {
  const img = btn.parentElement.querySelector("img");
  const modal = document.getElementById("modalImg");
  const imgGrande = document.getElementById("imgGrande");

  if (!img) return;

  imgGrande.src = img.src;
  modal.classList.add("activo");
}

/* CERRAR */
function cerrarImagen() {
  document.getElementById("modalImg").classList.remove("activo");
}

/* ESC */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarImagen();
});
// =======================
// MODALES / CONFIRMACIÓN
// =======================
function abrirConfirmacion(flujo) {

  flujoActual = flujo || null;

  const contenedor = document.getElementById("resumenConfirmacion");
  if (!contenedor) return;

  contenedor.innerHTML = generarResumenHTML();

  abrirModal("modalConfirmacion");
}
// =======================
// CARRITO / ACCIONES
// =======================
function agregarCarrito(btn) {

  const card = btn.closest(".card");
  if (!card) return;

  const nombre = card.querySelector(".nombre")?.textContent.trim() || "Producto";

  // ======================
  // TALLA
  // ======================
  const grupoTalla = card.querySelector(".tallas");
  let talla = "-";
  let precioTalla = 0;

  if (grupoTalla) {
    const tallaActiva = grupoTalla.querySelector(".talla-btn.activa");

    if (!tallaActiva) {
      mostrarNotificacion("Selecciona una talla");
      return;
    }

    talla = tallaActiva.textContent.trim();

    let precios = {};
    try {
      precios = JSON.parse(grupoTalla.dataset.precios || '{}');
    } catch (e) {}

    precioTalla = Number(precios[talla]) || 0;
  }

  // ======================
  // PAÑOLETA
  // ======================
  const grupoPanioleta = card.querySelector(".panioleta");
  let panioleta = "-";
  let precioPanioleta = 0;

  if (grupoPanioleta) {
    const activa = grupoPanioleta.querySelector(".panioleta-btn.activa");

    if (!activa) {
      mostrarNotificacion("Selecciona tipo de pañoleta");
      return;
    }

    panioleta = activa.textContent.trim();

    let precios = {};
    try {
      precios = JSON.parse(grupoPanioleta.dataset.precios || '{}');
    } catch (e) {}

    precioPanioleta = Number(precios[panioleta]) || 0;
  }
document.addEventListener("click", function(e){

  // ======================
  // TALLAS
  // ======================
  if(e.target.classList.contains("talla-btn")){
    const contenedor = e.target.closest(".tallas");

    if(!contenedor) return;

    contenedor.querySelectorAll(".talla-btn")
      .forEach(b => b.classList.remove("activa"));

    e.target.classList.add("activa");
  }

  // ======================
  // PAÑOLETA
  // ======================
  if(e.target.classList.contains("panioleta-btn")){
    const contenedor = e.target.closest(".panioleta");

    if(!contenedor) return;

    contenedor.querySelectorAll(".panioleta-btn")
      .forEach(b => b.classList.remove("activa"));

    e.target.classList.add("activa");
  }

});
  // ======================
  // PRECIO FINAL
  // ======================
  const precio = precioTalla + precioPanioleta;

  // ======================
  // PRODUCTO
  // ======================
  const producto = { 
    nombre, 
    talla, 
    panioleta, 
    precio 
  };

  carrito.push(producto);
  localStorage.setItem("carrito", JSON.stringify(carrito));

  actualizarContadorCarrito();

  mostrarNotificacion(`${nombre} agregado 🐾`);
}

function eliminarProducto(index) {

  if (index < 0 || index >= carrito.length) return;

  carrito.splice(index, 1);
  localStorage.setItem("carrito", JSON.stringify(carrito));

  renderCarrito();
  actualizarContadorCarrito();
}

// =======================
// CARRITO / VALIDACIÓN
// =======================
function vaciarCarrito() {

  if (!carrito.length) return;

  confirmarAccion("¿Seguro que quieres vaciar el carrito?", () => {

    carrito.length = 0;

    localStorage.setItem("carrito", JSON.stringify(carrito));

    renderCarrito();
    actualizarContadorCarrito();

    mostrarNotificacion("Carrito vaciado");
  });
}
function comprarDirecto(btn) {

  const card = btn.closest(".card");
  if (!card) return;

  const nombre = card.querySelector(".nombre")?.textContent.trim() || "Producto";

  const grupo = card.querySelector(".tallas");
  let talla = "-";
  let precio = 0;

  if (grupo) {
    const tallaActiva = grupo.querySelector(".talla-btn.activa");

    if (!tallaActiva) {
      mostrarNotificacion("Selecciona una talla");
      return;
    }

    talla = tallaActiva.textContent.trim();

    let precios = {};
    try {
      precios = JSON.parse(grupo.dataset.precios || '{}');
    } catch (e) {
      precios = {};
    }

    precio = Number(precios[talla]) || 0;

  } else {
    // 🔥 PRODUCTO SIN TALLA
    const precioBase = card.querySelector(".precio");

    if (!precioBase) {
      mostrarNotificacion("Error al obtener el precio");
      return;
    }

    precio = Number(precioBase.dataset.base) || 0;
  }

  // 🔥 MENSAJE LIMPIO
  let mensaje = `Hola, quiero comprar:\n`;
  mensaje += `• ${nombre} - Talla: ${talla} - ${formatearPrecio(precio)}`;

  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

  window.open(url, "_blank");
}
// =======================
// CARRITO / UI
// =======================
function renderCarrito() {

  const lista = document.getElementById("listaCarrito");
  const totalTexto = document.getElementById("total");

  if (!lista || !totalTexto) return;

  lista.innerHTML = "";

  let total = 0;

  if (carrito.length === 0) {
    lista.innerHTML = "<p class='carrito-vacio'>Tu carrito está vacío 🐾</p>";
    totalTexto.textContent = "Total: $0";
    return;
  }

  carrito.forEach((p, index) => {

    const precio = Number(p.precio) || 0;

    const li = document.createElement("li");
    li.classList.add("item-carrito");

    li.innerHTML = `
      <div class="item-info">
        <span class="item-nombre">${p.nombre}</span>
        <span class="item-detalle">Talla: ${p.talla || "-"}</span>
      </div>

      <div class="item-precio">
        ${formatearPrecio(precio)}
      </div>

      <button class="btn-eliminar" onclick="eliminarProducto(${index})" title="Eliminar producto">
  ✕
</button>
    `;

    lista.appendChild(li);

    total += precio;
  });

  totalTexto.textContent = "Total: " + formatearPrecio(total);
}

function actualizarContadorCarrito() {

  const btn = document.getElementById("btnCarrito");
  if (!btn) return;

  btn.setAttribute("data-count", carrito.length);

  btn.classList.remove("bump");
  void btn.offsetWidth;
  btn.classList.add("bump");

  setTimeout(() => btn.classList.remove("bump"), 300);
}

// =======================
// CARRITO / MODAL
// =======================
function abrirCarrito() {

  cerrarMenu(); // 🔥 evita conflicto

  abrirModal("modalCarrito");
  renderCarrito();
}

function cerrarCarrito() {
  cerrarModal("modalCarrito");
}

// =======================
// MODAL CONFIRMACIÓN GLOBAL
// =======================
let accionConfirmada = null;

function confirmarAccion(mensaje, callback) {

  const texto = document.getElementById("mensajeConfirmacion");
  const btn = document.getElementById("btnConfirmarAccion");

  if (!texto || !btn) return;

  texto.textContent = mensaje;

  accionConfirmada = callback;

  btn.onclick = () => {
    if (accionConfirmada) accionConfirmada();
    cerrarModal("modalConfirmarAccion");
  };

  abrirModal("modalConfirmarAccion");
}

function cancelarAccion() {
  accionConfirmada = null;
  cerrarModal("modalConfirmarAccion");
}
// =======================
// CARRITO / RESUMEN
// =======================
function generarResumenHTML() {

  let html = `<div class="factura">`;

  let total = 0;

  html += `<h3>🧾 Resumen del pedido</h3>`;
  html += `<div class="factura-items">`;

  if (!carrito || carrito.length === 0) {
    html += `<p>El carrito está vacío</p>`;
  } else {
    carrito.forEach(p => {

      const precio = Number(p.precio) || 0;

      html += `
      <div class="factura-item">
          <span>${p.nombre} (${p.talla || "-"})</span>
          <span>${formatearPrecio(precio)}</span>
      </div>
      `;

      total += precio;
    });
  }

  html += `</div>`;

  html += `
  <div class="factura-total">
      <strong>Total:</strong>
      <span>${formatearPrecio(total)}</span>
  </div>
  `;

  html += `
  <div class="factura-extra">
      <p><strong>Entrega:</strong> ${tipoEntrega || "No definida"}</p>
      <p><strong>Pago:</strong> ${metodoPago || "Pendiente"}</p>
  </div>
  `;

  html += `</div>`;

  return html;
}
// =======================
// UI / NAVEGACIÓN
// =======================
const NAV_OFFSET = 80; // 🔥 altura del navbar (centralizado)

function scrollProductos() {

  const seccion = document.getElementById("productos");
  if (!seccion) return;

  const posicion = seccion.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;

  window.scrollTo({
    top: posicion,
    behavior: "smooth"
  });
}

// =======================
// UI / LOGIN
// =======================
function abrirLogin() {
  abrirModal("modalLogin");
}

function cerrarLogin() {
  cerrarModal("modalLogin");
}
// =======================
// UI / MENÚ MÓVIL (FIX PRO)
// =======================
const navLinks = document.getElementById("navLinks");
const overlay = document.getElementById("navOverlay");

function toggleMenu() {
  if (!navLinks || !overlay) return;

  const isOpen = navLinks.classList.contains("show");

  if (isOpen) {
    cerrarMenu();
  } else {
    abrirMenu();
  }
}

function abrirMenu() {
  navLinks.classList.add("show");
  overlay.classList.add("active");

  // 🔥 bloquear scroll (ANDROID FIX)
  document.body.style.overflow = "hidden";
}

function cerrarMenu() {
  navLinks.classList.remove("show");

  if (overlay) {
    overlay.classList.remove("active");
  }

  document.body.style.overflow = "auto";
}

// =======================
// EVENTOS
// =======================

// cerrar al tocar overlay
if (overlay) {
  overlay.addEventListener("click", cerrarMenu);
}

// cerrar al tocar un link
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", cerrarMenu);
});
// =======================
// FLUJO DE COMPRA / TIENDA
// =======================
function seleccionarTienda(tienda) {
  tiendaSeleccionada = tienda;

  cerrarModalTienda();
  abrirModal("modalPagoTienda");
}

function pagoTienda(metodo) {

  tipoEntrega = "Recoger en tienda";
  metodoPago = metodo;

  cerrarModal("modalPagoTienda");

  // 🔥 SI ES NEQUI → MISMO FLUJO CENTRAL
  if (metodo === "Nequi") {
    abrirConfirmacion("nequi");
  } else {
    abrirConfirmacion("tienda");
  }
}

// =======================
// FLUJO DE COMPRA / DOMICILIO
// =======================
function envioDomicilio() {

  tipoEntrega = "Envío a domicilio";
  metodoPago = "Nequi";

  cerrarCarrito();
  abrirNequi();
}

// =======================
// FLUJO DE COMPRA / CONTROLADOR
// =======================
function continuarFlujo() {

  cerrarModal("modalConfirmacion");

  // 🔥 NEQUI
  if (metodoPago === "Nequi") {

    abrirModal("modalNequi");

    const total = carrito.reduce((sum, p) => sum + (Number(p.precio) || 0), 0);

    const totalEl = document.getElementById("totalNequi");
    if (totalEl) {
      totalEl.innerText = formatearPrecio(total);
    }

    return;
  }

  // 🔥 RESTO → WHATSAPP
  enviarPedidoWhatsApp();
  let mensaje = "Pedido:\n\n";

let total = 0;

carrito.forEach(item => {
  const precio = Number(item.precio) || 0;

  mensaje += item.talla === "-" 
    ? `• ${item.nombre} - ${formatearPrecio(precio)}\n`
    : `• ${item.nombre} - Talla: ${item.talla} - ${formatearPrecio(precio)}\n`;

  total += precio;
});

mensaje += `\nTotal: ${formatearPrecio(total)}\n`;

if (tipoEntrega) {
  mensaje += `\nEntrega: ${tipoEntrega}\n`;
}

if (tipoEntrega === "Recoger en tienda" && tiendaSeleccionada) {
  mensaje += `Tienda: ${tiendaSeleccionada}\n`;
}

if (tipoEntrega === "Envío a domicilio") {
  mensaje += `\nDatos:\n`;
  mensaje += `Nombre: ${datos.nombre || "-"}\n`;
  mensaje += `Ciudad: ${datos.ciudad || "-"}\n`;
  mensaje += `Dirección: ${datos.direccion || "-"}\n`;
  mensaje += `Teléfono: ${datos.telefono || "-"}\n`;
}

if (metodoPago) {
  mensaje += `\nPago: ${metodoPago}`;
}
}
// =======================
// PAGOS / NEQUI
// =======================
function abrirNequi() {

  abrirModal("modalNequi");

  const total = carrito.reduce((sum, p) => sum + (Number(p.precio) || 0), 0);

  const totalEl = document.getElementById("totalNequi");
  if (totalEl) {
    totalEl.innerText = formatearPrecio(total);
  }
}

function cerrarNequi() {
  cerrarModal("modalNequi");
}

// =======================
// PAGOS / CONFIRMACIÓN
// =======================
const numeroNequi = document.getElementById("numeroNequi");
if (numeroNequi) {
  numeroNequi.textContent = CONFIG.nequi;
}
function confirmarPagoNequi() {

  cerrarModal("modalNequi");

  // 🔥 SI ES DOMICILIO → FORMULARIO
  if (tipoEntrega === "Envío a domicilio") {

    const seccion = document.getElementById("envios");
    if (!seccion) return;

    seccion.classList.add("activo");

    window.scrollTo({
      top: seccion.offsetTop - 60,
      behavior: "smooth"
    });

    return;
  }

  // 🔥 SI ES TIENDA → ENVÍO DIRECTO
  enviarPedidoWhatsApp();
}
// =======================
// FORMULARIO / EVENTO
// =======================
const formEnvios = document.getElementById("formEnvios");

if (formEnvios) {
  formEnvios.addEventListener("submit", function (e) {

    e.preventDefault();

    // ⚠️ solo asignar si no viene definido
    metodoPago = metodoPago || "Nequi";

    const datos = {
      nombre: document.getElementById("nombre")?.value.trim(),
      ciudad: document.getElementById("ciudad")?.value.trim(),
      direccion: document.getElementById("direccion")?.value.trim(),
      telefono: document.getElementById("telefono")?.value.trim()
    };

   // =======================
// VALIDACIONES AVANZADAS
// =======================

// NOMBRE
if (datos.nombre.length < 3) {
  mostrarNotificacion("Nombre inválido");
  return;
}

// CIUDAD
if (datos.ciudad.length < 3) {
  mostrarNotificacion("Ciudad inválida");
  return;
}

// DIRECCIÓN
if (datos.direccion.length < 5) {
  mostrarNotificacion("Dirección muy corta");
  return;
}

// TELÉFONO
if (!/^\d+$/.test(datos.telefono)) {
  mostrarNotificacion("El teléfono solo debe contener números");
  return;
}

if (datos.telefono.length < 7 || datos.telefono.length > 10) {
  mostrarNotificacion("Número de teléfono inválido");
  return;
}

    enviarPedidoWhatsApp(datos);

    // 🔥 LIMPIAR Y CERRAR
    this.reset();

    const seccion = document.getElementById("envios");
    if (seccion) seccion.classList.remove("activo");
  });
}
document.getElementById("telefono").addEventListener("input", function(){
  this.value = this.value.replace(/[^0-9]/g, "");
});
// =======================
// WHATSAPP / ENVÍO DE PEDIDO
// =======================
function enviarPedidoWhatsApp(datos = {}) {

  if (!carrito || carrito.length === 0) {
    mostrarNotificacion("Tu carrito está vacío");
    return;
  }

  let mensaje = "🛒 Pedido:\n\n";

  let total = 0;

carrito.forEach(item => {

  const precio = Number(item.precio) || 0;

  mensaje += `• ${item.nombre}\n`;

  if(item.talla && item.talla !== "-"){
    mensaje += `  - Talla: ${item.talla}\n`;
  }

  if(item.panioleta && item.panioleta !== "-"){
    mensaje += `  - Pañoleta: ${item.panioleta}\n`;
  }

  mensaje += `  - Precio: ${formatearPrecio(precio)}\n\n`;

  total += precio;
});

  mensaje += `\n💰 Total: ${formatearPrecio(total)}\n`;
  mensaje += `\n📦 Tipo de entrega: ${tipoEntrega || "No definido"}\n`;

  if (tipoEntrega === "Recoger en tienda") {
    mensaje += `🏬 Tienda: ${tiendaSeleccionada || "No definida"}\n`;
  }

  if (tipoEntrega === "Envío a domicilio") {
    mensaje += `\n📦 Datos:\n`;
    mensaje += `👤 ${datos.nombre || "-"}\n`;
    mensaje += `📍 ${datos.ciudad || "-"}\n`;
    mensaje += `🏠 ${datos.direccion || "-"}\n`;
    mensaje += `📱 ${datos.telefono || "-"}\n`;
  }

  mensaje += `\n💳 Método de pago: ${metodoPago || "No definido"}`;

  // 🔥 CODIFICAR TODO EL MENSAJE
  const mensajeCodificado = encodeURIComponent(mensaje);

  // 🔥 USAR CONFIG GLOBAL
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${mensajeCodificado}`;

  window.open(url, "_blank");
}
// =======================
// FILTROS / CATEGORÍAS
// =======================
function filtrarCategoria(categoria) {

  const cards = document.querySelectorAll("#productos .card");
  const categorias = document.querySelectorAll(".cat");

  // 🔘 activar categoría visual
  categorias.forEach(cat => {
    cat.classList.toggle(
      "active",
      cat.dataset.cat?.toLowerCase() === categoria.toLowerCase()
    );
  });

  // 📦 filtrar productos (SIN romper grid)
  cards.forEach(card => {

    const cardCat = card.dataset.categoria?.toLowerCase() || "";
    const coincide = categoria === "todos" || cardCat === categoria.toLowerCase();

    if (coincide) {
      card.style.display = "";
      setTimeout(() => card.classList.remove("oculto"), 10);
    } else {
      card.classList.add("oculto");
      setTimeout(() => card.style.display = "none", 200);
    }

  });

  // 🎯 scroll UX
  scrollProductos();
}
// =======================
// NOTIFICACIONES / UI
// =======================
function mostrarNotificacion(mensaje, duracion = 3000) {

  const noti = document.getElementById("notificacion");
  if (!noti) return;

  noti.textContent = mensaje;
  noti.classList.add("show");

  // 🔥 evitar conflictos entre múltiples llamadas
  clearTimeout(noti._timeout);

  noti._timeout = setTimeout(() => {
    noti.classList.remove("show");
  }, duracion);
}
// =======================
// EVENTOS / CLICK GLOBAL
// =======================
document.addEventListener("click", (e) => {

// =======================
// EVENTO / TALLAS + PAÑOLETA (UNIFICADO)
// =======================
if (e.target.classList.contains("talla-btn") || e.target.classList.contains("panioleta-btn")) {

  const btn = e.target;
  const card = btn.closest(".card");
  if (!card) return;

  // ======================
  // ACTIVAR BOTÓN
  // ======================
  if (btn.classList.contains("talla-btn")) {
    const grupo = btn.closest(".tallas");
    grupo.querySelectorAll(".talla-btn").forEach(b => b.classList.remove("activa"));
    btn.classList.add("activa");
  }

  if (btn.classList.contains("panioleta-btn")) {
    const grupo = btn.closest(".panioleta");
    grupo.querySelectorAll(".panioleta-btn").forEach(b => b.classList.remove("activa"));
    btn.classList.add("activa");
  }

  // ======================
  // CALCULAR PRECIO TOTAL
  // ======================
  const precioTexto = card.querySelector(".precio");

  let precioTalla = 0;
  let precioPanioleta = 0;

  // TALLA
  const grupoTalla = card.querySelector(".tallas");
  if (grupoTalla) {
    const activa = grupoTalla.querySelector(".talla-btn.activa");
    if (activa) {
      const precios = JSON.parse(grupoTalla.dataset.precios || '{}');
      precioTalla = Number(precios[activa.textContent.trim()]) || 0;
    }
  }

  // PAÑOLETA
  const grupoPanioleta = card.querySelector(".panioleta");
  if (grupoPanioleta) {
    const activa = grupoPanioleta.querySelector(".panioleta-btn.activa");
    if (activa) {
      const precios = JSON.parse(grupoPanioleta.dataset.precios || '{}');
      precioPanioleta = Number(precios[activa.textContent.trim()]) || 0;
    }
  }

  const total = precioTalla + precioPanioleta;

  if (total > 0) {
    precioTexto.textContent = formatearPrecio(total);
  }
}

  // =======================
  // EVENTO / CERRAR MODAL
  // =======================
  if (e.target.classList.contains("modal")) {
    e.target.classList.remove("activo");
  }

});


// =======================
// EVENTOS / INICIALIZACIÓN
// =======================
document.addEventListener("DOMContentLoaded", () => {

  // 🔥 contador inicial
  actualizarContadorCarrito();

  // =======================
  // EVENTO / CATEGORÍAS
  // =======================
  document.querySelectorAll(".cat").forEach(cat => {
    cat.addEventListener("click", () => {
      filtrarCategoria(cat.dataset.cat);
    });
  });

});
