const productosPropios = [
    { id: "p1", nombre: "iPhone 14 128GB", precio: 449.99, imagen: "img/iphone-14.png" },
    { id: "p2", nombre: "iPhone 15 Pro 128GB", precio: 799.99, imagen: "img/iphone-15-pro.png" },
    { id: "p3", nombre: "iPhone 15 256GB", precio: 699.99, imagen: "img/iphone-15.png" }
];

let productos = productosPropios;


let carrito = [];
const carritoGuardado = localStorage.getItem("carrito");
if (carritoGuardado !== null) {
    carrito = JSON.parse(carritoGuardado);
}




function mostrarProductos() {
    const contenedor = document.getElementById("lista-productos");
    contenedor.innerHTML = "";

    for (let i = 0; i < productos.length; i++) {
        const p = productos[i];
        contenedor.innerHTML += `
            <div class="producto">
                <img src="${p.imagen}" alt="${p.nombre}">
                <h3>${p.nombre}</h3>
                <p class="precio">USD ${p.precio}</p>
                <button class="btn btn-primary" onclick="agregarAlCarrito('${p.id}')">Agregar al carrito</button>
            </div>
        `;
    }
}


function cargarProductos() {
    mostrarProductos();

    fetch("https://dummyjson.com/products/category/smartphones?limit=3")
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (datos) {
            for (let i = 0; i < datos.products.length; i++) {
                const d = datos.products[i];
                productos.push({
                    id: "api" + d.id,
                    nombre: d.title,
                    precio: d.price,
                    imagen: d.thumbnail
                });
            }
            mostrarProductos();
        })
        .catch(function (error) {
            console.log("No se pudo cargar la API:", error);
        });
}

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
    let encontrado = false;

    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id === id) {
            carrito[i].cantidad = carrito[i].cantidad + 1;
            encontrado = true;
        }
    }

    if (encontrado === false) {
        for (let i = 0; i < productos.length; i++) {
            if (productos[i].id === id) {
                carrito.push({
                    id: productos[i].id,
                    nombre: productos[i].nombre,
                    precio: productos[i].precio,
                    imagen: productos[i].imagen,
                    cantidad: 1
                });
            }
        }
    }

    document.getElementById("aviso-carrito").textContent = "Producto agregado al carrito.";
    actualizarCarrito();
}

function cambiarCantidad(id, cambio) {
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id === id) {
            carrito[i].cantidad = carrito[i].cantidad + cambio;
        }
    }

    const nuevoCarrito = [];
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].cantidad > 0) {
            nuevoCarrito.push(carrito[i]);
        }
    }
    carrito = nuevoCarrito;

    actualizarCarrito();
}

function eliminarProducto(id) {
    const nuevoCarrito = [];
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id !== id) {
            nuevoCarrito.push(carrito[i]);
        }
    }
    carrito = nuevoCarrito;

    actualizarCarrito();
}

function mostrarCarrito() {
    const lista = document.getElementById("lista-carrito");
    lista.innerHTML = "";

    let total = 0;
    let cantidadTotal = 0;

    for (let i = 0; i < carrito.length; i++) {
        const item = carrito[i];
        const subtotal = item.precio * item.cantidad;
        total = total + subtotal;
        cantidadTotal = cantidadTotal + item.cantidad;

        lista.innerHTML += `
            <li class="item-carrito">
                <img src="${item.imagen}" alt="${item.nombre}">
                <span class="item-nombre">${item.nombre}</span>
                <span>USD ${item.precio}</span>
                <div class="cantidad">
                    <button class="btn btn-outline-light btn-sm" onclick="cambiarCantidad('${item.id}', -1)" aria-label="Restar una unidad de ${item.nombre}">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn btn-outline-light btn-sm" onclick="cambiarCantidad('${item.id}', 1)" aria-label="Sumar una unidad de ${item.nombre}">+</button>
                </div>
                <span>USD ${subtotal.toFixed(2)}</span>
                <button class="btn btn-danger btn-sm" onclick="eliminarProducto('${item.id}')">Eliminar</button>
            </li>
        `;
    }

    if (carrito.length === 0) {
        lista.innerHTML = "<li>El carrito está vacío.</li>";
    }

    document.getElementById("total").textContent = total.toFixed(2);
    document.getElementById("contador").textContent = cantidadTotal;
}

function actualizarCarrito() {
    guardarCarrito();
    mostrarCarrito();
}

function vaciarCarrito() {
    carrito = [];
    document.getElementById("aviso-carrito").textContent = "El carrito fue vaciado.";
    actualizarCarrito();
}

// Simula la compra (no hay pago real).
function finalizarCompra() {
    if (carrito.length === 0) {
        document.getElementById("aviso-carrito").textContent = "Agregá productos antes de comprar.";
    } else {
        carrito = [];
        document.getElementById("aviso-carrito").textContent = "¡Gracias por tu compra! Nos pondremos en contacto con vos.";
        actualizarCarrito();
    }
}


function validarFormulario(evento) {
    const nombre = document.getElementById("nombre").value;
    const email = document.getElementById("email").value;
    const mensaje = document.getElementById("mensaje").value;
    const aviso = document.getElementById("aviso-form");

    if (nombre.trim() === "" || email.trim() === "" || mensaje.trim() === "") {
        evento.preventDefault();
        aviso.textContent = "Completá todos los campos.";
    } else if (email.includes("@") === false || email.includes(".") === false) {
        evento.preventDefault();
        aviso.textContent = "Ingresá un correo electrónico válido.";
    } else {
        aviso.textContent = "";
    }
}

document.getElementById("btn-comprar").addEventListener("click", finalizarCompra);
document.getElementById("btn-vaciar").addEventListener("click", vaciarCarrito);
document.getElementById("form-contacto").addEventListener("submit", validarFormulario);

cargarProductos();
mostrarCarrito();
