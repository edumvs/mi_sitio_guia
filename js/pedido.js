// ===== 3. Estado del pedido y utilidades =====
const pedido = []; // cada ítem: { nombre, precio, cantidad }

const lista = document.getElementById('lista-pedido');
const totalTexto = document.getElementById('total');
const mensajeVacio = document.getElementById('pedido-vacio');
const aviso = document.getElementById('aviso');
const tituloPedido = document.getElementById('titulo-pedido');
const btnVaciar = document.getElementById('btn-vaciar');

function soles(monto) {
    return 'S/ ' + monto.toFixed(2);
}

function calcularTotal() {
    return pedido.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
}

function anunciar(mensaje) {
    aviso.textContent = mensaje;
}

// ===== 4. Dibujar la lista con el DOM =====
function render() {
    lista.replaceChildren(); // borra los <li> anteriores de forma limpia

    for (const item of pedido) {
        const li = document.createElement('li');

        const texto = document.createElement('span');
        const subtotal = soles(item.precio * item.cantidad);
        texto.textContent = `${item.cantidad} × ${item.nombre} · ${subtotal}`;

        const contAcciones = document.createElement('div');
        contAcciones.style.display = 'flex';
        contAcciones.style.gap = '0.4rem';

        // Botón Restar (−)
        const restarBtn = document.createElement('button');
        restarBtn.type = 'button';
        restarBtn.textContent = '−';
        restarBtn.dataset.nombre = item.nombre;
        restarBtn.className = 'btn-restar';
        restarBtn.setAttribute('aria-label', `Restar un ${item.nombre}`);

        // Botón Sumar (+)
        const sumarBtn = document.createElement('button');
        sumarBtn.type = 'button';
        sumarBtn.textContent = '+';
        sumarBtn.dataset.nombre = item.nombre;
        sumarBtn.className = 'btn-sumar';
        sumarBtn.setAttribute('aria-label', `Sumar un ${item.nombre}`);

        // Botón Quitar completo
        const quitarBtn = document.createElement('button');
        quitarBtn.type = 'button';
        quitarBtn.className = 'btn-quitar';
        quitarBtn.dataset.nombre = item.nombre;
        quitarBtn.textContent = 'Quitar';
        quitarBtn.setAttribute('aria-label', `Quitar ${item.nombre}`);

        contAcciones.append(restarBtn, sumarBtn, quitarBtn);
        li.append(texto, contAcciones);
        lista.append(li);
    }

    totalTexto.textContent = soles(calcularTotal());
    mensajeVacio.hidden = pedido.length > 0;
    if (btnVaciar) {
        btnVaciar.style.display = pedido.length > 0 ? 'inline-block' : 'none';
    }
}

// ===== 5. Añadir y quitar con delegación de eventos =====
function agregar(nombre, precio) {
    const existente = pedido.find((item) => item.nombre === nombre);
    if (existente) {
        existente.cantidad++;
    } else {
        pedido.push({ nombre, precio, cantidad: 1 });
    }
    render();
    anunciar(`Se añadió ${nombre}. Total: ${soles(calcularTotal())}.`);
}

function cambiarCantidad(nombre, delta) {
    const item = pedido.find((i) => i.nombre === nombre);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        quitar(nombre);
    } else {
        render();
        anunciar(`Cantidad actualizada de ${nombre}. Total: ${soles(calcularTotal())}.`);
    }
}

function quitar(nombre) {
    const posicion = pedido.findIndex((item) => item.nombre === nombre);
    if (posicion === -1) return;
    pedido.splice(posicion, 1);
    render();
    anunciar(`Se quitó ${nombre}. Total: ${soles(calcularTotal())}.`);
    tituloPedido.focus(); // El foco vuelve al título por accesibilidad
}

function vaciarPedido() {
    if (pedido.length === 0) return;
    const confirmar = window.confirm('¿Estás seguro de que deseas vaciar todo el pedido?');
    if (confirmar) {
        pedido.length = 0;
        render();
        anunciar('Se ha vaciado el pedido por completo.');
        tituloPedido.focus();
    }
}

// Delegación para los botones "Añadir" del catálogo
const catalogoEl = document.querySelector('.catalogo');
if (catalogoEl) {
    catalogoEl.addEventListener('click', (evento) => {
        const boton = evento.target.closest('.btn-anadir');
        if (!boton) return;
        const producto = boton.closest('.producto');
        agregar(producto.dataset.nombre, Number(producto.dataset.precio));
    });
}

// Delegación para los botones dentro de la lista del pedido (+, -, quitar)
lista.addEventListener('click', (evento) => {
    const botonSumar = evento.target.closest('.btn-sumar');
    const botonRestar = evento.target.closest('.btn-restar');
    const botonQuitar = evento.target.closest('.btn-quitar');

    if (botonSumar) {
        cambiarCantidad(botonSumar.dataset.nombre, 1);
    } else if (botonRestar) {
        cambiarCantidad(botonRestar.dataset.nombre, -1);
    } else if (botonQuitar) {
        quitar(botonQuitar.dataset.nombre);
    }
});

if (btnVaciar) {
    btnVaciar.addEventListener('click', vaciarPedido);
}

render();