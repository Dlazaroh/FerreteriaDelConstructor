/**
 * Lógica del Carrito de Compras, Checkout y Lista de Deseos - Ferretería del Constructor
 * Maneja el almacenamiento local (localStorage), actualización de interfaz, contadores y transferencia desde wishlist.
 */

document.addEventListener('DOMContentLoaded', () => {
    actualizarContadorCarrito();
    
    // Si estamos en la página del carrito, renderizar la vista detallada
    if (document.getElementById('tabla-carrito-body')) {
        renderizarCarrito();
    }
});

/**
 * Delegación de eventos global: Captura clics en controles de cantidad, eliminación, vaciado, checkout y transferencia desde wishlist
 */
document.addEventListener('click', (event) => {
    // Botón decrementar cantidad (-)
    const btnMenos = event.target.closest('.btn-qty-menos');
    if (btnMenos) {
        event.preventDefault();
        const index = parseInt(btnMenos.getAttribute('data-index'));
        cambiarCantidadPorIndice(index, -1);
        return;
    }

    // Botón incrementar cantidad (+)
    const btnMas = event.target.closest('.btn-qty-mas');
    if (btnMas) {
        event.preventDefault();
        const index = parseInt(btnMas.getAttribute('data-index'));
        cambiarCantidadPorIndice(index, 1);
        return;
    }

    // Botón eliminar ítem (🗑️)
    const btnEliminar = event.target.closest('.btn-delete-item');
    if (btnEliminar) {
        event.preventDefault();
        const index = parseInt(btnEliminar.getAttribute('data-index'));
        eliminarDelCarritoPorIndice(index);
        return;
    }

    // Botón vaciar carrito
    const btnVaciar = event.target.closest('.btn-modern-danger-outline') || event.target.closest('#btn-vaciar-carrito');
    if (btnVaciar) {
        event.preventDefault();
        vaciarCarrito();
        return;
    }

    /**
     * Vacía todo el contenido del carrito previa confirmación
     */
    function vaciarCarrito() {
        if (confirm('¿Estás seguro de vaciar todo el carrito de compras?')) {
            localStorage.removeItem('carrito_ferreteria');
            actualizarContadorCarrito();
            renderizarCarrito();
        }
    }

    // Botón de checkout ("Continuar con la Compra")
    const btnCheckout = event.target.closest('#btn-checkout');
    if (btnCheckout) {
        event.preventDefault();
        procesarCheckoutPedido();
        return;
    }

    // Botón para mover producto de la Lista de Deseos al Carrito y redirigir
    const btnMover = event.target.closest('.btn-mover-carrito');
    if (btnMover) {
        event.preventDefault();

        // Localizar la fila padre (tr) contenedora de los datos del producto
        const fila = btnMover.closest('tr');
        if (!fila) return;

        const id_producto = fila.getAttribute('data-id-producto');
        const nombre = fila.getAttribute('data-nombre');
        const precio = parseFloat(fila.getAttribute('data-precio')) || 0;
        const imagen = fila.getAttribute('data-imagen');

        // Recuperar y actualizar el carrito local
        let carrito = obtenerCarrito();
        const index = carrito.findIndex(item => item.id_producto == id_producto);

        if (index > -1) {
            carrito[index].cantidad += 1;
        } else {
            carrito.push({
                id_producto: id_producto,
                nombre: nombre,
                precio: precio,
                imagen: imagen,
                cantidad: 1,
                stockMax: 999
            });
        }

        // Guardar cambios en localStorage y actualizar contadores
        guardarCarrito(carrito);

        // Definir la URL base de forma segura y redirigir al carrito para visualizar y comprar
        const base = typeof AppConfig !== 'undefined' ? AppConfig.baseUrl : '/FerreteriaDelConstructor/';
        window.location.href = `${base}views/clientes/carrito.php`;
        return;
    }
});

/**
 * Obtiene los elementos actuales del carrito desde localStorage
 */
function obtenerCarrito() {
    let carrito = localStorage.getItem('carrito_ferreteria');
    return carrito ? JSON.parse(carrito) : [];
}

/**
 * Guarda los elementos en localStorage y actualiza contadores
 */
function guardarCarrito(carrito) {
    localStorage.setItem('carrito_ferreteria', JSON.stringify(carrito));
    actualizarContadorCarrito();
}

/**
 * Actualiza el número total de productos en la insignia del header
 */
function actualizarContadorCarrito() {
    let carrito = obtenerCarrito();
    let totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    
    let contadorBadge = document.getElementById('contador-carrito');
    if (contadorBadge) {
        contadorBadge.textContent = totalItems;
    }
}

/**
 * Modifica la cantidad de un producto específico en el carrito mediante su índice
 */
function cambiarCantidadPorIndice(index, delta) {
    let carrito = obtenerCarrito();
    if (carrito[index]) {
        let nuevaCantidad = carrito[index].cantidad + delta;
        let stockMax = carrito[index].stockMax || 999;

        if (nuevaCantidad > 0 && nuevaCantidad <= stockMax) {
            carrito[index].cantidad = nuevaCantidad;
            guardarCarrito(carrito);
            renderizarCarrito();
        } else if (nuevaCantidad > stockMax) {
            alert("Has alcanzado el límite máximo de stock disponible.");
        } else {
            carrito.splice(index, 1);
            guardarCarrito(carrito);
            renderizarCarrito();
        }
    }
}

/**
 * Elimina un producto por completo del carrito mediante su índice
 */
function eliminarDelCarritoPorIndice(index) {
    let carrito = obtenerCarrito();
    if (carrito[index]) {
        carrito.splice(index, 1);
        guardarCarrito(carrito);
        renderizarCarrito();
    }
}


/**
 * Procesa el checkout del pedido creando dinámicamente un formulario POST tradicional
 * hacia views/clientes/pedidos.php, enviando los productos del carrito, la fecha de hoy
 * y limpiando el almacenamiento local de forma sincronizada.
 */
function procesarCheckoutPedido() {
    let carrito = obtenerCarrito();
    
    if (!carrito || carrito.length === 0) {
        alert("Tu carrito de compras está vacío. Agrega productos antes de continuar.");
        return;
    }

    const base = typeof AppConfig !== 'undefined' ? AppConfig.baseUrl : '/FerreteriaDelConstructor/';

    // Crear formulario dinámico POST no intrusivo
    const form = document.createElement("form");
    form.method = "POST";
    form.action = `${base}views/clientes/pedidos.php`;

    // Campo oculto para la acción del controlador de pedidos
    const inputAccion = document.createElement("input");
    inputAccion.type = "hidden";
    inputAccion.name = "accion";
    inputAccion.value = "registrar_pedido";

    // Campo oculto con el JSON de los productos del carrito
    const inputCarrito = document.createElement("input");
    inputCarrito.type = "hidden";
    inputCarrito.name = "carrito_data";
    inputCarrito.value = JSON.stringify(carrito);

    // Obtener la fecha de hoy en formato YYYY-MM-DD para cumplir con la generación del pedido
    const fechaHoy = new Date().toISOString().split('T')[0];
    const inputFecha = document.createElement("input");
    inputFecha.type = "hidden";
    inputFecha.name = "fecha_pedido";
    inputFecha.value = fechaHoy;

    form.appendChild(inputAccion);
    form.appendChild(inputCarrito);
    form.appendChild(inputFecha);
    document.body.appendChild(form);

    // Limpieza local del carrito tras preparar el payload de envío
    localStorage.removeItem("carrito_ferreteria");
    actualizarContadorCarrito();

    // Envío síncrono del formulario hacia pedidos.php para generar el nuevo pedido en la BD
    form.submit();
}

/**
 * Renderiza la tabla y el resumen de costos en la vista del carrito (/views/clientes/carrito.php)
 */
function renderizarCarrito() {
    let carrito = obtenerCarrito();
    let tbody = document.getElementById('tabla-carrito-body');
    let totalGeneralElement = document.getElementById('total-general');
    let totalGeneralFinalElement = document.getElementById('total-general-final');
    const base = typeof AppConfig !== 'undefined' ? AppConfig.baseUrl : '/FerreteriaDelConstructor/';

    if (!tbody) return;

    if (carrito.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="padding: 2.5rem; text-align: center; color: #94a3b8;">Tu carrito está vacío. ¡Explora nuestros productos y añade herramientas o materiales!</td></tr>`;
        if (totalGeneralElement) totalGeneralElement.textContent = 'Q.0.00';
        if (totalGeneralFinalElement) totalGeneralFinalElement.textContent = 'Q.0.00';
        return;
    }

    let html = '';
    let totalGeneralFinal = 0;

    carrito.forEach((item, index) => {
        let subtotalItem = parseFloat(item.precio) * parseInt(item.cantidad);
        totalGeneralFinal += subtotalItem;

        let nombreImagen = item.imagen ? item.imagen.split('/').pop() : 'Taladro-Atornillador-Inalambrico.png';
        let imgRuta = `${base}assets/imgs/${nombreImagen}`;

        html += `
            <tr>
                <td>
                    <div class="cart-product-info" style="display: flex; align-items: center; gap: 1rem;">
                        <img src="${imgRuta}" alt="${item.nombre}" style="width: 45px; height: 45px; object-fit: contain; border-radius: 4px; background: #f1f5f9;" onerror="this.src='${base}assets/imgs/Taladro-Atornillador-Inalambrico.png'">
                        <span class="cart-product-name" style="font-weight: 600; color: #1e293b;">${item.nombre}</span>
                    </div>
                </td>
                <td style="color: #2563eb; font-weight: 600;">Q.${parseFloat(item.precio).toFixed(2)}</td>
                <td>
                    <div class="qty-input-group" style="display: flex; align-items: center; gap: 0.5rem;">
                        <button type="button" class="qty-control-btn btn-qty-menos" data-index="${index}" style="padding: 0.2rem 0.6rem; cursor: pointer; border: 1px solid #cbd5e1; background: #fff; border-radius: 4px;">-</button>
                        <span class="qty-display" style="font-weight: 600; min-width: 24px; text-align: center;">${item.cantidad}</span>
                        <button type="button" class="qty-control-btn btn-qty-mas" data-index="${index}" style="padding: 0.2rem 0.6rem; cursor: pointer; border: 1px solid #cbd5e1; background: #fff; border-radius: 4px;">+</button>
                    </div>
                </td>
                <td style="font-weight: bold; color: #0f172a;">Q.${subtotalItem.toFixed(2)}</td>
                <td style="text-align: right;">
                    <button type="button" class="btn-delete-item" data-index="${index}" title="Eliminar producto" style="background: transparent; border: none; cursor: pointer; font-size: 1.1rem;">🗑️</button>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;

    if (totalGeneralElement) {
        totalGeneralElement.textContent = `Q.${totalGeneralFinal.toFixed(2)}`;
    }

    if (totalGeneralFinalElement) {
        totalGeneralFinalElement.textContent = `Q.${totalGeneralFinal.toFixed(2)}`;
    }
}