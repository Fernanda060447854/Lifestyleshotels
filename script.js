// Variables globales
let carrito = [];
let contador = 0;
let usuarioRegistrado = localStorage.getItem('pestanaUser') || null;

// Referencias al DOM
const contadorElemento = document.getElementById('contador-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const totalPrecio = document.getElementById('total-precio');
const modalCarrito = document.getElementById('modal-carrito');
const modalRegistro = document.getElementById('modal-registro');
const zonaTotal = document.getElementById('zona-total');
const zonaPago = document.getElementById('zona-pago');
const zonaTicket = document.getElementById('zona-ticket');
const tituloCarrito = document.getElementById('titulo-carrito');

// Referencias de Usuario
const btnAnonimo = document.getElementById('btn-usuario-anonimo');
const avatarUsuario = document.getElementById('avatar-usuario');
const inicialUsuario = document.getElementById('inicial-usuario');
const menuUsuario = document.getElementById('menu-usuario');
const nombreUsuarioMenu = document.getElementById('nombre-usuario-menu');

// --- 1. NAVEGACIÓN ---
function mostrarCatalogo() {
    document.getElementById('inicio').style.display = 'none';
    document.getElementById('contenido-oculto').style.display = 'block';
    window.scrollTo(0, 0); 
}
function mostrarInicio() {
    document.getElementById('inicio').style.display = 'flex'; 
    document.getElementById('contenido-oculto').style.display = 'none';
    window.scrollTo(0, 0);
}
function irA(idSeccion) {
    document.getElementById('inicio').style.display = 'none';
    document.getElementById('contenido-oculto').style.display = 'block';
    setTimeout(() => {
        const seccion = document.getElementById(idSeccion);
        if (seccion) seccion.scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// --- 2. INICIALIZAR SESIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    if (usuarioRegistrado) mostrarSesionIniciada(usuarioRegistrado);
});

// --- 3. REGISTRO Y SESIÓN ---
function registrarUsuario() {
    const nombreInput = document.getElementById('input-nombre').value;
    if (nombreInput.trim() === '') return;
    localStorage.setItem('pestanaUser', nombreInput);
    usuarioRegistrado = nombreInput;
    alert(`¡Registro exitoso! Bienvenido a Pestana CR7, ${nombreInput}.`);
    cerrarRegistro();
    mostrarSesionIniciada(nombreInput);
    document.getElementById('formulario-registro').reset();
}
function mostrarSesionIniciada(nombre) {
    btnAnonimo.style.display = 'none';
    avatarUsuario.style.display = 'flex';
    inicialUsuario.innerText = nombre.charAt(0).toUpperCase();
    nombreUsuarioMenu.innerText = `Hola, ${nombre.split(' ')[0]}`;
}
function toggleMenuUsuario() {
    menuUsuario.style.display = menuUsuario.style.display === 'none' ? 'block' : 'none';
}
function cerrarSesion() {
    localStorage.removeItem('pestanaUser');
    usuarioRegistrado = null;
    menuUsuario.style.display = 'none';
    avatarUsuario.style.display = 'none';
    btnAnonimo.style.display = 'flex';
    alert("Has cerrado sesión correctamente.");
}

// --- 4. CARRITO ---
function agregarAlCarrito(nombre, precio) {
    carrito.push({ nombre, precio });
    contador++;
    contadorElemento.innerText = contador;
    resetearVistaCarrito();
    actualizarCarrito();
}

function actualizarCarrito() {
    listaCarrito.innerHTML = '';
    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío.</p>';
        totalPrecio.innerText = '$0';
        return;
    }
    let total = 0;
    carrito.forEach((producto, index) => {
        total += producto.precio;
        const div = document.createElement('div');
        div.classList.add('item-carrito');
        div.innerHTML = `
            <div>
                <h4>${producto.nombre}</h4>
                <p>$${producto.precio} USD</p>
            </div>
            <button class="btn-eliminar" onclick="eliminarDelCarrito(${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        listaCarrito.appendChild(div);
    });
    totalPrecio.innerText = `$${total}`;
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    contador--;
    contadorElemento.innerText = contador;
    actualizarCarrito();
}

// --- 5. MODALES Y MÉTODOS DE PAGO ---
function abrirCarrito() {
    resetearVistaCarrito();
    modalCarrito.style.display = 'block';
}
function cerrarCarrito() { modalCarrito.style.display = 'none'; }
function abrirRegistro() { modalRegistro.style.display = 'block'; }
function cerrarRegistro() { modalRegistro.style.display = 'none'; }

function resetearVistaCarrito() {
    listaCarrito.style.display = 'block';
    zonaTotal.style.display = 'block';
    zonaPago.style.display = 'none';
    zonaTicket.style.display = 'none';
    tituloCarrito.innerText = 'Tu Carrito';
}

function mostrarPago() {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío. Agrega algo primero.");
        return;
    }
    listaCarrito.style.display = 'none';
    zonaTotal.style.display = 'none';
    zonaPago.style.display = 'block';
    tituloCarrito.innerText = 'Método de Pago';
}

document.addEventListener('change', function(e) {
    if (e.target.name === 'pago') {
        const formTarjeta = document.getElementById('form-tarjeta');
        if (e.target.value === 'tarjeta') {
            formTarjeta.style.display = 'block';
        } else {
            formTarjeta.style.display = 'none';
        }
    }
});

function confirmarPago() {
    zonaPago.style.display = 'none';
    tituloCarrito.innerText = 'Check-in Digital';
    zonaTicket.style.display = 'block';
    
    document.getElementById("qrcode").innerHTML = "";
    let codigoReserva = "PESTANA-CR7-" + Math.floor(Math.random() * 1000000);

    new QRCode(document.getElementById("qrcode"), {
        text: codigoReserva,
        width: 200,
        height: 200,
        colorDark : "#000000",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });

    carrito = [];
    contador = 0;
    contadorElemento.innerText = 0;
    actualizarCarrito();
}

window.onclick = function(event) {
    if (event.target == modalCarrito) { cerrarCarrito(); }
    if (event.target == modalRegistro) { cerrarRegistro(); }
    if (!event.target.closest('.user-container')) {
        menuUsuario.style.display = 'none';
    }
}

// --- 6. RESEÑAS ---
let productoActualResena = "";
let calificacionActual = 5;

const resenasBase = {
    "Suite Lifestyle": [{ usuario: "Carlos M.", estrellas: 5, texto: "Increíble experiencia. El check-in con QR fue súper rápido." }],
    "Paquete CR7 VIP": [{ usuario: "Luis R.", estrellas: 5, texto: "Vale cada centavo. Las amenidades son de otro nivel." }],
    "Cena Maridaje": [{ usuario: "Sofía G.", estrellas: 5, texto: "La mejor cena que he tenido." }],
    "Entrenamiento CR7": [{ usuario: "Diego F.", estrellas: 5, texto: "El entrenador es muy profesional." }],
    "Hotel Jiménez Plaza": [{ usuario: "Ana M.", estrellas: 4, texto: "Muy céntrico y cómodo. Excelente atención." }],
    "Hotel Gran Kadir": [{ usuario: "Luis R.", estrellas: 5, texto: "Las instalaciones son de primera. Volveré pronto." }],
    "Hotel Colonial": [{ usuario: "Marta G.", estrellas: 5, texto: "Un lugar con mucha historia y muy limpio." }],
    "Hotel Avenida": [{ usuario: "Pedro S.", estrellas: 4, texto: "Buen precio y ubicación inmejorable." }],
    "Hotel Palacio Chihuahua": [{ usuario: "Elena R.", estrellas: 5, texto: "Un hotel majestuoso, el servicio es de 10." }],
    "Hotel Vista CUA": [{ usuario: "Jorge M.", estrellas: 4, texto: "Las vistas desde el piso 10 son increíbles." }],
    "Hotel Ejecutivo Chihuahua": [{ usuario: "Andrés T.", estrellas: 5, texto: "Ideal para trabajar, el internet es súper rápido." }],
    "Hotel Boutique CUA": [{ usuario: "Carla V.", estrellas: 5, texto: "Cada rincón está diseñado con mucho gusto." }],
    "Hotel Rincón del Sol": [{ usuario: "Familia López", estrellas: 4, texto: "Muy acogedor, los niños la pasaron genial." }],
    "Hotel Sierra Madre": [{ usuario: "Raúl G.", estrellas: 5, texto: "Despertar con vista a la sierra no tiene precio." }],
    "Hotel Tecnológico": [{ usuario: "Ing. Sánchez", estrellas: 4, texto: "Excelente ubicación para visitar las maquilas." }],
    "Hotel Distrito Uno": [{ usuario: "Felipe A.", estrellas: 5, texto: "La zona más exclusiva y el hotel a la altura." }],
    "Hotel Cumbres": [{ usuario: "Diana L.", estrellas: 5, texto: "Tranquilidad total, perfecto para desconectarse." }],
    "Hotel San Felipe": [{ usuario: "Sr. Ramírez", estrellas: 4, texto: "Tradición pura, el trato es muy familiar." }],
    "Hotel Central CUA": [{ usuario: "Lucía F.", estrellas: 4, texto: "Caminando llegas a la catedral y a los museos." }]
};

function abrirResenas(nombreProducto) {
    productoActualResena = nombreProducto;
    document.getElementById('titulo-resenas').innerText = `Reseñas: ${nombreProducto}`;
    
    let resenasGuardadas = JSON.parse(localStorage.getItem('resenasPestana')) || {};
    let resenasMostrar = resenasGuardadas[nombreProducto] || resenasBase[nombreProducto] || [];
    
    const lista = document.getElementById('lista-resenas');
    lista.innerHTML = '';
    
    if (resenasMostrar.length === 0) {
        lista.innerHTML = '<p style="text-align:center; color:#888;">Aún no hay reseñas. ¡Sé el primero!</p>';
    } else {
        resenasMostrar.forEach(r => {
            let estrellasHTML = '';
            for(let i=0; i<5; i++) {
                estrellasHTML += i < r.estrellas ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
            }
            lista.innerHTML += `
                <div class="resena-item">
                    <div class="resena-header">
                        <strong>${r.usuario}</strong>
                        <span class="estrellas-pequenas">${estrellasHTML}</span>
                    </div>
                    <p>"${r.texto}"</p>
                </div>
            `;
        });
    }
    
    document.getElementById('texto-resena').value = '';
    calificacionActual = 5;
    actualizarEstrellasInput(5);
    document.getElementById('modal-resenas').style.display = 'block';
}

function cerrarResenas() {
    document.getElementById('modal-resenas').style.display = 'none';
}

function calificar(n) {
    calificacionActual = n;
    actualizarEstrellasInput(n);
}

function actualizarEstrellasInput(n) {
    const estrellas = document.querySelectorAll('.estrellas-input i');
    estrellas.forEach((estrella, index) => {
        estrella.className = index < n ? 'fas fa-star activa' : 'far fa-star';
    });
}

function guardarResena() {
    const texto = document.getElementById('texto-resena').value;
    const usuario = localStorage.getItem('pestanaUser') || 'Usuario Anónimo';
    let resenasGuardadas = JSON.parse(localStorage.getItem('resenasPestana')) || {};
    
    if (!resenasGuardadas[productoActualResena]) {
        resenasGuardadas[productoActualResena] = resenasBase[productoActualResena] ? [...resenasBase[productoActualResena]] : [];
    }
    
    resenasGuardadas[productoActualResena].unshift({ usuario, estrellas: calificacionActual, texto });
    localStorage.setItem('resenasPestana', JSON.stringify(resenasGuardadas));
    alert("¡Gracias por tu observación!");
    abrirResenas(productoActualResena);
}

// --- 7. CARACTERÍSTICAS (SOLO JIMÉNEZ) ---
function abrirCaracteristicas(nombreHotel) {
    document.getElementById('titulo-caracteristicas').innerText = `Características: ${nombreHotel}`;
    const lista = document.getElementById('lista-caracteristicas');
    lista.innerHTML = '';
    
    // Datos específicos para los 4 hoteles de Jiménez
    const caracteristicas = {
        "Hotel Jiménez Plaza": ["Wi-Fi Gratis", "Estacionamiento", "Aire Acondicionado", "Recepción 24h"],
        "Hotel Gran Kadir": ["Wi-Fi Gratis", "Alberca", "Gimnasio", "Desayuno Incluido", "Bar"],
        "Hotel Colonial": ["Wi-Fi Gratis", "Restaurante", "Jardín", "Pet Friendly"],
        "Hotel Avenida": ["Wi-Fi Gratis", "Estacionamiento", "Vista a la Ciudad", "Room Service"]
    };
    
    let listaCarac = caracteristicas[nombreHotel] || ["Wi-Fi Gratis", "Recepción 24h"];
    
    listaCarac.forEach(carac => {
        let icono = "fa-check-circle";
        if (carac.includes("Wi-Fi")) icono = "fa-wifi";
        if (carac.includes("Alberca")) icono = "fa-swimmer";
        if (carac.includes("Gimnasio")) icono = "fa-dumbbell";
        if (carac.includes("Desayuno") || carac.includes("Restaurante")) icono = "fa-utensils";
        if (carac.includes("Estacionamiento")) icono = "fa-parking";
        if (carac.includes("Vista")) icono = "fa-mountain";
        if (carac.includes("Bar")) icono = "fa-glass-martini-alt";
        
        lista.innerHTML += `
            <div class="caracteristica-item">
                <i class="fas ${icono}"></i>
                <span>${carac}</span>
            </div>
        `;
    });
    
    document.getElementById('modal-caracteristicas').style.display = 'block';
}

function cerrarCaracteristicas() {
    document.getElementById('modal-caracteristicas').style.display = 'none';
}

// --- 8. BUSCADOR DE HOTELES SEPARADO (JIMÉNEZ Y CHIHUAHUA) ---
function buscarHoteles() {
    const input = document.getElementById('buscador-input');
    const texto = input.value.toLowerCase().trim();
    const catalogo = document.getElementById('catalogo').querySelector('.contenedor');
    
    let seccionJimenez = document.getElementById('seccion-jimenez');
    let seccionChihuahua = document.getElementById('seccion-chihuahua');

    // --- LÓGICA PARA JIMÉNEZ ---
    if (texto.includes("jimenez") || texto.includes("jiménez") || texto.includes("kadir") || texto.includes("colonial") || texto.includes("avenida")) {
        if (document.getElementById('contenido-oculto').style.display === 'none') mostrarCatalogo();
        
        if (!seccionJimenez) {
            seccionJimenez = document.createElement('div');
            seccionJimenez.id = 'seccion-jimenez';
            seccionJimenez.innerHTML = `
                <h3 class="categoria-titulo" style="color: var(--rojo);">Resultados: Hoteles en Jiménez</h3>
                <div class="grid-productos">
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Jiménez Plaza" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Jiménez Plaza</h4>
                            <p>Ubicado en el corazón de Jiménez.</p>
                            <span class="precio">$150 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Jiménez Plaza', 150)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Jiménez Plaza')"><i class="fas fa-star"></i> Ver Reseñas</button>
                            <button class="btn-caracteristicas" onclick="abrirCaracteristicas('Hotel Jiménez Plaza')"><i class="fas fa-list"></i> Características</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Gran Kadir" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Gran Kadir</h4>
                            <p>Habitaciones de lujo con acceso al club deportivo.</p>
                            <span class="precio">$220 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Gran Kadir', 220)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Gran Kadir')"><i class="fas fa-star"></i> Ver Reseñas</button>
                            <button class="btn-caracteristicas" onclick="abrirCaracteristicas('Hotel Gran Kadir')"><i class="fas fa-list"></i> Características</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Colonial" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Colonial</h4>
                            <p>Estilo clásico y confort en el centro de la ciudad.</p>
                            <span class="precio">$180 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Colonial', 180)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Colonial')"><i class="fas fa-star"></i> Ver Reseñas</button>
                            <button class="btn-caracteristicas" onclick="abrirCaracteristicas('Hotel Colonial')"><i class="fas fa-list"></i> Características</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Avenida" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Avenida</h4>
                            <p>Vistas espectaculares y fácil acceso a las vías principales.</p>
                            <span class="precio">$190 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Avenida', 190)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Avenida')"><i class="fas fa-star"></i> Ver Reseñas</button>
                            <button class="btn-caracteristicas" onclick="abrirCaracteristicas('Hotel Avenida')"><i class="fas fa-list"></i> Características</button>
                        </div>
                    </div>
                </div>
            `;
            catalogo.insertBefore(seccionJimenez, catalogo.firstChild);
        } else {
            seccionJimenez.style.display = 'block';
        }
        
        if (seccionChihuahua) seccionChihuahua.style.display = 'none';

    // --- LÓGICA PARA CHIHUAHUA (CUU) ---
    } else if (texto.includes("cuu") || texto.includes("chihuahua")) {
        if (document.getElementById('contenido-oculto').style.display === 'none') mostrarCatalogo();

        if (!seccionChihuahua) {
            seccionChihuahua = document.createElement('div');
            seccionChihuahua.id = 'seccion-chihuahua';
            seccionChihuahua.innerHTML = `
                <h3 class="categoria-titulo" style="color: var(--rojo);">Resultados: Hoteles en Chihuahua (CUU)</h3>
                <div class="grid-productos">
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1542314831-c6a4d1424b94?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Palacio Chihuahua" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Palacio Chihuahua</h4>
                            <p>Lujo y elegancia en el centro histórico.</p>
                            <span class="precio">$200 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Palacio Chihuahua', 200)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Palacio Chihuahua')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Vista CUA" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Vista CUA</h4>
                            <p>Vistas panorámicas de la ciudad de Chihuahua.</p>
                            <span class="precio">$180 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Vista CUA', 180)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Vista CUA')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Ejecutivo Chihuahua" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Ejecutivo Chihuahua</h4>
                            <p>Perfecto para viajeros de negocios.</p>
                            <span class="precio">$160 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Ejecutivo Chihuahua', 160)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Ejecutivo Chihuahua')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Boutique CUA" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Boutique CUA</h4>
                            <p>Diseño exclusivo y atención personalizada.</p>
                            <span class="precio">$250 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Boutique CUA', 250)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Boutique CUA')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Rincón del Sol" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Rincón del Sol</h4>
                            <p>Ambiente cálido y familiar en Chihuahua.</p>
                            <span class="precio">$130 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Rincón del Sol', 130)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Rincón del Sol')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Sierra Madre" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Sierra Madre</h4>
                            <p>Rodeado de naturaleza y tranquilidad.</p>
                            <span class="precio">$170 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Sierra Madre', 170)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Sierra Madre')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Tecnológico" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Tecnológico</h4>
                            <p>Cerca de las principales zonas industriales.</p>
                            <span class="precio">$140 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Tecnológico', 140)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Tecnológico')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Distrito Uno" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Distrito Uno</h4>
                            <p>En la zona más moderna y exclusiva.</p>
                            <span class="precio">$210 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Distrito Uno', 210)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Distrito Uno')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Cumbres" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Cumbres</h4>
                            <p>Vistas inigualables a las montañas.</p>
                            <span class="precio">$230 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Cumbres', 230)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Cumbres')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel San Felipe" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel San Felipe</h4>
                            <p>Tradición y buen servicio garantizado.</p>
                            <span class="precio">$120 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel San Felipe', 120)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel San Felipe')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                    <div class="tarjeta">
                        <img src="https://images.unsplash.com/photo-1542314831-c6a4d1424b94?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Hotel Central CUA" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';">
                        <div class="tarjeta-info">
                            <h4>Hotel Central CUA</h4>
                            <p>Ubicación inmejorable, a pasos de todo.</p>
                            <span class="precio">$190 USD</span>
                            <button class="btn-comprar" onclick="agregarAlCarrito('Hotel Central CUA', 190)">Reservar</button>
                            <button class="btn-resenas" onclick="abrirResenas('Hotel Central CUA')"><i class="fas fa-star"></i> Ver Reseñas</button>
                        </div>
                    </div>
                </div>
            `;
            catalogo.insertBefore(seccionChihuahua, catalogo.firstChild);
        } else {
            seccionChihuahua.style.display = 'block';
        }
        
        if (seccionJimenez) seccionJimenez.style.display = 'none';

    } else {
        if (seccionJimenez) seccionJimenez.style.display = 'none';
        if (seccionChihuahua) seccionChihuahua.style.display = 'none';
    }
}