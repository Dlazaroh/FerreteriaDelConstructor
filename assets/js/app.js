/**
 * app.js - Lógica centralizada y no intrusiva para Ferretería del Constructor
 * Gestiona catálogo (API y DOM pre-renderizado), filtros en tiempo real, carrito,
 * lista de deseos, reseñas, validaciones y controles visuales de administración.
 */

window.BASE_URL = window.BASE_URL || (
    (typeof AppConfig !== "undefined" && AppConfig.baseUrl) 
        ? AppConfig.baseUrl 
        : window.location.origin + "/FerreteriaDelConstructor/"
);

const BASE_URL = window.BASE_URL;

document.addEventListener("DOMContentLoaded", () => {
    const contenedorProductos = document.getElementById("contenedor-productos");
    const inputBusqueda = document.getElementById("busqueda");
    const selectCategoria = document.getElementById("filtro-categoria");
    const rangePrecio = document.getElementById("filtro-precio");
    const spanPrecioVal = document.getElementById("precio-max-val");
    const productCount = document.getElementById("product-count");
    const emptyFilterState = document.getElementById("empty-filter-state");
    const btnReset = document.getElementById("reset-filters");
    const formContacto = document.getElementById("form-contacto");
    const formResena = document.getElementById("form-resena");
    const tablaBodyAdmin = document.getElementById("tabla-admin-wishlist-body");
    const inputBusquedaAdmin = document.getElementById("busqueda-admin-wishlist");
    const contenedorWishlist = document.getElementById("contenedor-wishlist-cliente");
    const tablaEstadosBody = document.getElementById("tabla-estados-body");

    let listaProductos = [];

    // ==========================================
    // 1. CONSUMO DE API Y RENDERIZADO DINÁMICO
    // ==========================================
    async function cargarDatosIniciales() {
        if (!contenedorProductos) return;
        try {
            const respuestaProd = await fetch(`${BASE_URL}api/productos.php`);
            if (!respuestaProd.ok) throw new Error("Error al obtener los productos de la API.");
            listaProductos = await respuestaProd.json();
            renderizarProductos(listaProductos);
        } catch (error) {
            console.error("Fallo en la solicitud fetch:", error);
            contenedorProductos.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; color: var(--danger, #ef4444); padding: 2rem;">
                    <p>No se pudo conectar con el servidor o la API. Verifique su conexión local.</p>
                </div>`;
        }
    }

    function renderizarProductos(productos) {
        if (!contenedorProductos) return;
        contenedorProductos.innerHTML = "";

        if (!productos || productos.length === 0) {
            contenedorProductos.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                    <p>No se encontraron herramientas o accesorios con los criterios seleccionados.</p>
                </div>`;
            return;
        }

        productos.forEach(prod => {
            const card = document.createElement("div");
            card.className = "card-producto";
            const nombreImg = prod.imagen ? prod.imagen.split("/").pop() : "Taladro-Atornillador-Inalambrico.png";
            const enStock = parseInt(prod.cantidad) > 0;

            card.innerHTML = `
                <div class="card-body">
                    <span class="badge-cat">${prod.categoria || ""}</span>
                    <h3 class="card-title">${prod.nombre}</h3>
                    <p class="card-precio">Q.${parseFloat(prod.precio).toFixed(2)}</p>
                    <p style="font-size:0.85rem; color: var(--gray, #9ca3af); margin-bottom: 0.5rem;">
                        ${enStock ? "Disponibles: " + prod.cantidad : '<span style="color:red;">Agotado</span>'}
                    </p>
                    <div style="display:flex; gap:0.5rem; margin-top:auto; flex-wrap:wrap;">
                        <a href="${BASE_URL}views/clientes/productos.php?id=${prod.id_producto}" class="btn btn-outline" style="flex:1; text-align:center;">Detalles</a>
                        <button type="button" class="btn btn-outline btn-guardar"
                            data-id="${prod.id_producto}"
                            data-nombre="${prod.nombre}"
                            data-precio="${prod.precio}"
                            data-imagen="${nombreImg}"
                            data-descripcion="${prod.descripcion || ""}"
                            style="flex:1;" title="Guardar en lista de deseos">Guardar</button>
                        <button type="button" class="btn btn-agregar"
                            data-id="${prod.id_producto}"
                            data-nombre="${prod.nombre}"
                            data-precio="${prod.precio}"
                            data-imagen="${nombreImg}"
                            data-stock="${prod.cantidad}"
                            style="flex:100%;" ${!enStock ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ""}>Comprar</button>
                    </div>
                </div>
            `;
            contenedorProductos.appendChild(card);
        });
    }

    // ==========================================
    // 2. BÚSQUEDA Y FILTROS UNIFICADOS
    // ==========================================
    function aplicarFiltros() {
        const textoBusqueda = inputBusqueda ? inputBusqueda.value.toLowerCase().trim() : "";
        const categoriaSeleccionada = selectCategoria ? selectCategoria.value : "";
        const precioMaximo = rangePrecio ? parseFloat(rangePrecio.value) : 2200;

        if (spanPrecioVal && rangePrecio) {
            spanPrecioVal.textContent = "Q." + precioMaximo;
        }

        if (contenedorProductos && listaProductos.length > 0) {
            const filtrados = listaProductos.filter(prod => {
                const coincideTexto = (prod.nombre || "").toLowerCase().includes(textoBusqueda) ||
                                      (prod.descripcion || "").toLowerCase().includes(textoBusqueda) ||
                                      (prod.categoria || "").toLowerCase().includes(textoBusqueda);
                const coincideCategoria = categoriaSeleccionada === "" || String(prod.id_categoria) === categoriaSeleccionada;
                const coincidePrecio = parseFloat(prod.precio) <= precioMaximo;
                return coincideTexto && coincideCategoria && coincidePrecio;
            });
            renderizarProductos(filtrados);
            return;
        }

        const productCards = document.querySelectorAll(".product-card");
        if (productCards.length > 0) {
            let visibles = 0;
            productCards.forEach(card => {
                const nombre = (card.getAttribute("data-nombre") || "").toLowerCase();
                const categoria = card.getAttribute("data-categoria") || "";
                const precio = parseFloat(card.getAttribute("data-precio")) || 0;

                const coincideTexto = nombre.includes(textoBusqueda);
                const coincideCategoria = categoriaSeleccionada === "" || categoria === categoriaSeleccionada;
                const coincidePrecio = precio <= precioMaximo;

                if (coincideTexto && coincideCategoria && coincidePrecio) {
                    card.style.display = "flex";
                    visibles++;
                } else {
                    card.style.display = "none";
                }
            });

            if (productCount) {
                productCount.textContent = `${visibles} productos disponibles`;
            }
            if (emptyFilterState) {
                emptyFilterState.style.display = visibles === 0 ? "block" : "none";
            }
        }
    }

    if (inputBusqueda) inputBusqueda.addEventListener("input", aplicarFiltros);
    if (selectCategoria) selectCategoria.addEventListener("change", aplicarFiltros);
    if (rangePrecio) rangePrecio.addEventListener("input", aplicarFiltros);

    if (btnReset) {
        btnReset.addEventListener("click", () => {
            if (inputBusqueda) inputBusqueda.value = "";
            if (selectCategoria) selectCategoria.value = "";
            if (rangePrecio) rangePrecio.value = rangePrecio.max || 2200;
            aplicarFiltros();
        });
    }

    // ==========================================
    // 3. CARRITO Y LISTA DE DESEOS (LOCALSTORAGE)
    // ==========================================
    function actualizarContadorCarrito() {
        const contadorCarrito = document.getElementById("contador-carrito");
        if (!contadorCarrito) return;
        const carrito = JSON.parse(localStorage.getItem("carrito_ferreteria")) || [];
        const totalItems = carrito.reduce((acc, item) => acc + (parseInt(item.cantidad) || 0), 0);
        contadorCarrito.textContent = totalItems;
    }

    function agregarAlCarrito(producto) {
        const carrito = JSON.parse(localStorage.getItem("carrito_ferreteria")) || [];
        const stockMax = parseInt(producto.stockMax ?? producto.cantidad) || 99;
        const index = carrito.findIndex(item => String(item.id_producto) === String(producto.id_producto));

        if (index > -1) {
            if (carrito[index].cantidad < stockMax) {
                carrito[index].cantidad += 1;
            } else {
                alert("Has alcanzado el límite de stock disponible para este producto.");
                return;
            }
        } else {
            carrito.push({
                id_producto: producto.id_producto,
                nombre: producto.nombre,
                precio: parseFloat(producto.precio) || 0,
                imagen: producto.imagen || "",
                cantidad: 1,
                stockMax: stockMax
            });
        }

        localStorage.setItem("carrito_ferreteria", JSON.stringify(carrito));
        actualizarContadorCarrito();
    }

    function agregarAListaDeseos(producto, redirigir = false) {
        const wishlist = JSON.parse(localStorage.getItem("wishlist_ferreteria")) || [];
        const existe = wishlist.some(item => String(item.id_producto) === String(producto.id_producto));

        if (!existe) {
            wishlist.push({
                id_producto: producto.id_producto,
                nombre: producto.nombre,
                precio: parseFloat(producto.precio) || 0,
                imagen: producto.imagen || "",
                descripcion: producto.descripcion || ""
            });
            localStorage.setItem("wishlist_ferreteria", JSON.stringify(wishlist));
            if (!redirigir) {
                alert(`¡"${producto.nombre}" ha sido guardado en tu lista de deseos para consultar o comprar después!`);
            }
        } else if (!redirigir) {
            alert("Este producto ya se encuentra registrado en tu lista de deseos.");
        }

        if (redirigir) {
            window.location.href = `${BASE_URL}views/clientes/index.php?action=agregar_deseo&id_producto=${producto.id_producto}`;
        }
    }

    function obtenerProductoDesdeBoton(btn) {
        const idProd = btn.getAttribute("data-id");
        if (btn.hasAttribute("data-nombre")) {
            return {
                id_producto: idProd,
                nombre: btn.getAttribute("data-nombre"),
                precio: parseFloat(btn.getAttribute("data-precio")) || 0,
                imagen: btn.getAttribute("data-imagen") || "",
                stockMax: parseInt(btn.getAttribute("data-stock")) || 99,
                descripcion: btn.getAttribute("data-descripcion") || ""
            };
        }
        return listaProductos.find(p => String(p.id_producto) === String(idProd)) || null;
    }

    // ==========================================
    // 4. DELEGACIÓN DE EVENTOS GLOBAL (NO INTRUSIVO)
    // ==========================================
    document.addEventListener("click", (e) => {
        // Añadir al carrito desde catálogo
        const btnAgregar = e.target.closest(".btn-agregar");
        if (btnAgregar) {
            e.preventDefault();
            const producto = obtenerProductoDesdeBoton(btnAgregar);
            if (producto) {
                agregarAlCarrito(producto);
                alert(`¡"${producto.nombre}" agregado al carrito de compras!`);
            }
            return;
        }

        // Guardar en lista de deseos
        const btnGuardar = e.target.closest(".btn-guardar");
        if (btnGuardar) {
            e.preventDefault();
            const producto = obtenerProductoDesdeBoton(btnGuardar);
            if (producto) {
                const esVistaCliente = Boolean(document.querySelector(".cliente-dashboard"));
                agregarAListaDeseos(producto, esVistaCliente);
            }
            return;
        }

        // ==========================================
        // GESTIÓN DE LISTA DE DESEOS (ESTADO FRONTEND PURO)
        // ==========================================

        // 1. Estado en memoria de la aplicación
        let listaDeseos = JSON.parse(localStorage.getItem("wishlist_ferreteria")) || [];

        // Renderizado inicial al cargar la vista ListaDeseos.php
        document.addEventListener("DOMContentLoaded", () => {
            renderizarListaDeseosFrontend();
        });

        /**
         * Renderiza dinámicamente la tabla de deseos basándose estrictamente 
         * en el estado actual de la memoria y el almacenamiento local.
         */
        function renderizarListaDeseosFrontend() {
            const contenedor = document.querySelector(".modern-table tbody");
            if (!contenedor) return; // Si no estamos en ListaDeseos.php, abortar

            // Limpiar la vista si la lista está vacía
            if (listaDeseos.length === 0) {
                contenedor.innerHTML = `
                    <tr>
                        <td colspan="5" style="text-align: center; color: #94a3b8; padding: 3rem;">
                            Tu lista de deseos está vacía actualmente. <br>
                            <a href="${BASE_URL}views/clientes/index.php" style="color: #2563eb; text-decoration: underline; font-weight: 600; margin-top: 0.5rem; display: inline-block;">Explorar el catálogo &rarr;</a>
                        </td>
                    </tr>`;
                return;
            }

            let htmlFilas = "";
            listaDeseos.forEach((prod, index) => {
                const nombreImg = prod.imagen ? prod.imagen.split("/").pop() : "Taladro-Atornillador-Inalambrico.png";
                const imgRuta = `${BASE_URL}assets/imgs/${nombreImg}`;
                const nombreProd = prod.nombre || "Producto";
                const precio = parseFloat(prod.precio) || 0;
                const idProd = prod.id_producto || 0;

                htmlFilas += `
                    <tr data-index="${index}" style="border-bottom: 1px solid #e2e8f0; transition: all 0.3s ease;">
                        <td style="padding: 1rem; text-align: center; width: 80px;">
                            <img src="${imgRuta}" alt="${nombreProd}" style="width: 50px; height: 50px; object-fit: contain; border-radius: 4px; background: #f1f5f9;" onerror="this.src='${BASE_URL}assets/imgs/Taladro-Atornillador-Inalambrico.png'">
                        </td>
                        <td style="padding: 1rem; font-weight: 600; color: #1e293b;">
                            ${nombreProd}
                        </td>
                        <td style="padding: 1rem; color: #64748b;">
                            Cliente
                        </td>
                        <td style="padding: 1rem; font-weight: 600; color: #2563eb;">
                            Q.${precio.toFixed(2)}
                        </td>
                        <td style="padding: 1rem; text-align: right; white-space: nowrap;">
                            <button type="button" 
                                    class="btn-modern btn-modern-primary btn-mover-carrito" 
                                    data-index="${index}"
                                    style="padding: 0.4rem 0.8rem; font-size: 0.85rem; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">
                                Enviar al carrito 🛒
                            </button>
                            
                            <button type="button" 
                                    class="btn-borrar-deseo"
                                    data-index="${index}"
                                    style="background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; padding: 0.4rem 0.6rem; border-radius: 4px; font-size: 0.85rem; cursor: pointer;" 
                                    title="Eliminar de la lista">
                                Borrar de la lista 🗑️
                            </button>
                        </td>
                    </tr>
                `;
            });

            contenedor.innerHTML = htmlFilas;
        }

        
        // ==========================================
        // GESTIÓN DE ACCIONES EN LISTA DE DESEOS (ROBUSTA Y SINCRONIZADA)
        // ==========================================

        document.addEventListener("click", function(e) {

            // 1. Botón "Enviar al carrito 🛒"
            const btnMoverCarrito = e.target.closest(".btn-mover-carrito");
            if (btnMoverCarrito) {
                e.preventDefault();

                const idProd = btnMoverCarrito.getAttribute("data-id");
                const nombre = btnMoverCarrito.getAttribute("data-nombre");
                const precio = parseFloat(btnMoverCarrito.getAttribute("data-precio")) || 0;
                const imagen = btnMoverCarrito.getAttribute("data-imagen") || "";
                const idDeseo = btnMoverCarrito.getAttribute("data-wishlist-id");

                const producto = {
                    id_producto: idProd,
                    nombre: nombre,
                    precio: precio,
                    imagen: imagen,
                    cantidad: 1,
                    stockMax: 99
                };

                // Agregar al carrito local de manera segura (con respaldo automático en localStorage)
                try {
                    if (typeof agregarAlCarrito === "function") {
                        agregarAlCarrito(producto);
                    } else {
                        let carrito = JSON.parse(localStorage.getItem("carrito_ferreteria")) || [];
                        const index = carrito.findIndex(item => String(item.id_producto) === String(idProd));
                        if (index > -1) {
                            carrito[index].cantidad += 1;
                        } else {
                            carrito.push(producto);
                        }
                        localStorage.setItem("carrito_ferreteria", JSON.stringify(carrito));
                    }
                } catch (err) {
                    console.error("Error al actualizar el carrito local:", err);
                }

                // Obtener la URL base de forma segura
                const baseUrl = (typeof AppConfig !== 'undefined' && AppConfig.baseUrl) ? AppConfig.baseUrl : '/';

                // Redirección síncrona al backend para borrar el registro de la wishlist en MySQL y abrir el carrito
                if (idDeseo && idDeseo !== "0") {
                    window.location.href = `${baseUrl}views/clientes/ListaDeseos.php?action=eliminar&id=${idDeseo}&redirect=carrito`;
                } else {
                    window.location.href = `${baseUrl}views/clientes/carrito.php`;
                }
                return;
            }

            // 2. Botón "Borrar de la lista 🗑️"
            const btnBorrarDeseo = e.target.closest(".btn-borrar-deseo");
            if (btnBorrarDeseo) {
                e.preventDefault();

                if (confirm("¿Estás seguro de eliminar este producto de tu lista de deseos?")) {
                    const idDeseo = btnBorrarDeseo.getAttribute("data-wishlist-id");
                    const baseUrl = (typeof AppConfig !== 'undefined' && AppConfig.baseUrl) ? AppConfig.baseUrl : '/';

                    if (idDeseo && idDeseo !== "0") {
                        // Redirección síncrona directa al backend para ejecutar la eliminación permanente (DELETE) en la BD
                        window.location.href = `${baseUrl}views/clientes/ListaDeseos.php?action=eliminar&id=${idDeseo}`;
                    } else {
                        // Fallback visual si no posee ID de base de datos
                        const fila = btnBorrarDeseo.closest("tr");
                        if (fila) fila.remove();
                    }
                }
                return;
            }
        });

        

        // Eliminar registro de wishlist global (vista admin)
        const btnEliminarAdmin = e.target.closest(".btn-eliminar-admin");
        if (btnEliminarAdmin) {
            e.preventDefault();
            const index = parseInt(btnEliminarAdmin.getAttribute("data-index"));
            const wishlist = JSON.parse(localStorage.getItem("wishlist_ferreteria")) || [];
            if (confirm("¿Estás seguro de remover este producto de la lista de deseos global?")) {
                wishlist.splice(index, 1);
                localStorage.setItem("wishlist_ferreteria", JSON.stringify(wishlist));
                cargarWishlistAdmin(inputBusquedaAdmin ? inputBusquedaAdmin.value : "");
            }
        }
    });

    // ==========================================
    // 5. VALIDACIONES DE FORMULARIOS
    // ==========================================
    if (formContacto) {
        formContacto.addEventListener("submit", (e) => {
            e.preventDefault();
            const correoInput = formContacto.querySelector('input[type="email"]');
            const telefonoInput = formContacto.querySelector('input[name="telefono"]');

            if (correoInput && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoInput.value)) {
                alert("Por favor, ingrese un correo electrónico válido.");
                return;
            }
            if (telefonoInput && !/^\+?[0-9\-+ ]{8,12}$/.test(telefonoInput.value)) {
                alert("Por favor, ingrese un número de teléfono válido.");
                return;
            }

            alert("Formulario validado y procesado exitosamente.");
            formContacto.submit();
        });
    }

    if (formResena) {
        formResena.addEventListener("submit", (e) => {
            const idUsuario = formResena.querySelector('input[name="id_usuario"]')?.value;
            const idProducto = formResena.querySelector('input[name="id_producto"]')?.value;
            const comentario = formResena.querySelector('textarea[name="comentario"]')?.value.trim();

            if (!idUsuario || !idProducto || !comentario) {
                e.preventDefault();
                alert("Por favor, completa todos los campos requeridos para enviar tu reseña.");
            }
        });
    }

    // ==========================================
    // 6. VISTAS DE WISHLIST (ADMIN Y CLIENTE)
    // ==========================================
    function cargarWishlistAdmin(filtro = "") {
        if (!tablaBodyAdmin) return;
        const wishlist = JSON.parse(localStorage.getItem("wishlist_ferreteria")) || [];
        tablaBodyAdmin.innerHTML = "";

        const resultados = wishlist.filter(item =>
            item.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
            String(item.id_producto).includes(filtro)
        );

        if (resultados.length === 0) {
            tablaBodyAdmin.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 3rem; color: #6b7280;">
                        No se encontraron registros de listas de deseos activas.
                    </td>
                </tr>`;
            return;
        }

        resultados.forEach((prod) => {
            const indiceReal = wishlist.findIndex(p => String(p.id_producto) === String(prod.id_producto));
            const nombreImg = prod.imagen ? prod.imagen.split("/").pop() : "Taladro-Atornillador-Inalambrico.png";
            const fila = document.createElement("tr");
            fila.style.borderBottom = "1px solid #e5e7eb";
            fila.innerHTML = `
                <td style="padding: 1rem; color: #4b5563; font-weight: bold;">#${prod.id_producto}</td>
                <td style="padding: 1rem;">
                    <img src="${BASE_URL}assets/imgs/${nombreImg}" alt="${prod.nombre}" style="width: 40px; height: 40px; object-fit: contain; border-radius: 4px; background: #f3f4f6;">
                </td>
                <td style="padding: 1rem; color: #111827; font-weight: 500;">${prod.nombre}</td>
                <td style="padding: 1rem; color: #2563eb; font-weight: bold;">Q.${parseFloat(prod.precio).toFixed(2)}</td>
                <td style="padding: 1rem; text-align: center;">
                    <button type="button" class="btn-eliminar-admin" data-index="${indiceReal}" style="background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">Remover del Sistema</button>
                </td>
            `;
            tablaBodyAdmin.appendChild(fila);
        });
    }

    if (inputBusquedaAdmin) {
        inputBusquedaAdmin.addEventListener("input", (e) => cargarWishlistAdmin(e.target.value));
    }

    function renderizarWishlistCliente() {
        if (!contenedorWishlist) return;
        const wishlist = JSON.parse(localStorage.getItem("wishlist_ferreteria")) || [];
        contenedorWishlist.innerHTML = "";

        if (wishlist.length === 0) {
            contenedorWishlist.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: #f9fafb; border-radius: 8px;">
                    <p style="font-size: 1.1rem; color: #6b7280; margin-bottom: 1rem;">Tu lista de deseos está vacía.</p>
                    <a href="${BASE_URL}views/clientes/index.php" class="btn" style="text-decoration: none; display: inline-block; padding: 0.75rem 1.5rem; background: #2563eb; color: white; border-radius: 4px;">Explorar productos</a>
                </div>`;
            return;
        }

        wishlist.forEach((prod, index) => {
            const nombreImg = prod.imagen ? prod.imagen.split("/").pop() : "Taladro-Atornillador-Inalambrico.png";
            const card = document.createElement("div");
            card.className = "card-producto";
            card.style.cssText = "background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; box-shadow: 0 1px 3px rgba(0,0,0,0.1);";
            card.innerHTML = `
                <img src="${BASE_URL}assets/imgs/${nombreImg}" alt="${prod.nombre}" class="card-img" style="width: 100%; height: 180px; object-fit: contain; margin-bottom: 1rem;">
                <div class="card-body" style="display: flex; flex-direction: column; flex: 1;">
                    <h3 class="card-title" style="font-size: 1.1rem; margin-bottom: 0.5rem; color: #111827;">${prod.nombre}</h3>
                    <p class="card-precio" style="font-size: 1.25rem; font-weight: bold; color: #2563eb; margin-bottom: 0.5rem;">Q.${parseFloat(prod.precio).toFixed(2)}</p>
                    <p style="font-size: 0.85rem; color: #4b5563; margin-bottom: 1rem; flex: 1;">${prod.descripcion || "Sin descripción detallada."}</p>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: auto;">
                        <button type="button" class="btn btn-mover-carrito" data-id="${prod.id_producto}" style="flex: 1; background: #2563eb; color: white; border: none; padding: 0.5rem; border-radius: 4px; cursor: pointer; text-align: center;">Comprar</button>
                        <button type="button" class="btn-quitar-wishlist" data-index="${index}" style="background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; padding: 0.5rem 0.75rem; border-radius: 4px; cursor: pointer;" title="Quitar de la lista">Quitar</button>
                    </div>
                </div>
            `;
            contenedorWishlist.appendChild(card);
        });
    }

    // ==========================================
    // 7. CRUD ESTADOS DETALLE PEDIDO (FETCH API)
    // ==========================================
    if (tablaEstadosBody) {
        cargarEstados();
    }

    // Inicialización general
    actualizarContadorCarrito();
    cargarDatosIniciales();
    cargarWishlistAdmin();
    renderizarWishlistCliente();
});

// ==========================================
// 8. FUNCIONES GLOBALES DE RESEÑAS, CRUD Y MODALES
// ==========================================
window.registrarResenaProducto = function(idProducto, calificacion, comentario) {
    if (!calificacion || calificacion < 1 || calificacion > 5) {
        alert("Por favor, seleccione una calificación válida entre 1 y 5 estrellas.");
        return false;
    }
    if (!comentario || comentario.trim() === "") {
        alert("El comentario no puede estar vacío.");
        return false;
    }

    const resenas = JSON.parse(localStorage.getItem("resenas_ferreteria")) || [];
    resenas.push({
        id_producto: idProducto,
        calificacion: parseInt(calificacion),
        comentario: comentario.trim(),
        fecha: new Date().toLocaleDateString()
    });

    localStorage.setItem("resenas_ferreteria", JSON.stringify(resenas));
    alert("¡Muchas gracias! Su reseña y calificación han sido registradas exitosamente.");
    return true;
};

const API_ESTADO_DETALLE_URL = `${BASE_URL}api/estadoDetallePedido.php`;

async function cargarEstados() {
    const tbody = document.getElementById("tabla-estados-body");
    if (!tbody) return;
    try {
        const response = await fetch(API_ESTADO_DETALLE_URL);
        if (!response.ok) throw new Error("Error al obtener los datos de la API.");
        const result = await response.json();
        const estados = Array.isArray(result) ? result : (result.data || []);

        if (estados.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #94a3b8; padding: 2.5rem;">No hay estados registrados.</td></tr>`;
            return;
        }

        tbody.innerHTML = estados.map(item => {
            const id = item.id_estado_detalle_pedido || item.id;
            return `
                <tr>
                    <td style="font-weight: 600; color: #64748b;">#${id}</td>
                    <td><span class="badge-status">${item.nombre}</span></td>
                    <td style="color: #64748b;">${item.descripcion || "Sin descripción"}</td>
                    <td style="text-align: right; white-space: nowrap;">
                        <button type="button" class="btn-modern btn-modern-warning" onclick='abrirModalEditar(${JSON.stringify(item)})'>✏️ Editar</button>
                        <button type="button" class="btn-modern btn-modern-danger" onclick="eliminarEstado(${id})">🗑️ Eliminar</button>
                    </td>
                </tr>
            `;
        }).join("");
    } catch (error) {
        console.error(error);
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #dc2626; padding: 2.5rem;">Error al cargar la información del servidor.</td></tr>`;
    }
}

function abrirModalCrear() {
    document.getElementById("modal-titulo").textContent = "Crear Nuevo Estado";
    document.getElementById("formEstado").reset();
    document.getElementById("id_estado_detalle_pedido").value = "";
    document.getElementById("modalEstado").classList.add("show");
}

function abrirModalEditar(item) {
    if (document.getElementById("modal-titulo")) {
        document.getElementById("modal-titulo").textContent = "Editar Estado de Detalle";
        document.getElementById("id_estado_detalle_pedido").value = item.id_estado_detalle_pedido || item.id;
        document.getElementById("nombre").value = item.nombre || "";
        document.getElementById("descripcion").value = item.descripcion || "";
        document.getElementById("modalEstado").classList.add("show");
        return;
    }

    document.getElementById("edit-id").value = item.id_producto;
    document.getElementById("edit-nombre").value = item.nombre;
    document.getElementById("edit-categoria").value = item.id_categoria;
    document.getElementById("edit-precio").value = item.precio;
    document.getElementById("edit-cantidad").value = item.cantidad;
    document.getElementById("edit-imagen-actual").value = item.imagen || "default.jpg";
    document.getElementById("edit-descripcion").value = item.descripcion || "";

    const labelImg = document.getElementById("current-img-label");
    if (labelImg) {
        labelImg.innerText = item.imagen ? `Imagen actual: ${item.imagen}` : "Sin imagen registrada.";
    }
    document.getElementById("modal-editar").style.display = "flex";
}

function cerrarModal() {
    document.getElementById("modalEstado").classList.remove("show");
}

async function guardarEstado(event) {
    event.preventDefault();
    const id = document.getElementById("id_estado_detalle_pedido").value;
    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;

    const method = id ? "PUT" : "POST";
    const payload = id ? { id_estado_detalle_pedido: id, nombre, descripcion } : { nombre, descripcion };

    try {
        const response = await fetch(API_ESTADO_DETALLE_URL + (id ? `?id=${id}` : ""), {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (response.ok) {
            alert(result.mensaje || "Operación realizada con éxito.");
            cerrarModal();
            cargarEstados();
        } else {
            alert(result.mensaje || "Ocurrió un error al procesar la solicitud.");
        }
    } catch (error) {
        console.error(error);
        alert("Error de conexión con el servidor.");
    }
}

async function eliminarEstado(id) {
    if (!confirm("¿Estás seguro de que deseas eliminar este estado?")) return;
    try {
        const response = await fetch(`${API_ESTADO_DETALLE_URL}?id=${id}`, { method: "DELETE" });
        const result = await response.json();
        if (response.ok) {
            alert(result.mensaje || "Registro eliminado correctamente.");
            cargarEstados();
        } else {
            alert(result.mensaje || "No se pudo eliminar el registro.");
        }
    } catch (error) {
        console.error(error);
        alert("Error de red al intentar eliminar.");
    }
}

function toggleElemento(id, scrollTop = false) {
    const el = document.getElementById(id);
    if (!el) return;
    const oculto = el.style.display === "none" || el.style.display === "";
    el.style.display = oculto ? "block" : "none";
    if (oculto && scrollTop) {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function toggleFormularioNuevaCategoria() { toggleElemento("form-nueva-categoria", true); }
function toggleFormularioNuevo() { toggleElemento("form-nuevo-container", true); }
function toggleFormularioNuevoUsuario() { toggleElemento("form-nuevo-usuario", true); }

function abrirModalEditarCategoria(categoria) {
    document.getElementById("edit-cat-id").value = categoria.id_categoria;
    document.getElementById("edit-cat-descripcion").value = categoria.descripcion;
    document.getElementById("modal-editar-categoria").style.display = "flex";
}
function cerrarModalEditarCategoria() { document.getElementById("modal-editar-categoria").style.display = "none"; }

function abrirModalCrearPedido() { document.getElementById("modal-crear-pedido").style.display = "flex"; }
function cerrarModalCrearPedido() { document.getElementById("modal-crear-pedido").style.display = "none"; }

function abrirModalEstado(pedido) {
    document.getElementById("edit-pedido-id").value = pedido.id_pedido;
    document.getElementById("edit-pedido-estado").value = pedido.estado;
    document.getElementById("modal-pedido-info").innerText = `Pedido #${pedido.id_pedido} - Cliente: ${pedido.cliente || "N/A"}`;
    document.getElementById("modal-estado").style.display = "flex";
}
function cerrarModalEstado() { document.getElementById("modal-estado").style.display = "none"; }
function cerrarModalEditar() { document.getElementById("modal-editar").style.display = "none"; }

function abrirModalEditarUsuario(usuario) {
    document.getElementById("edit-usr-id").value = usuario.id_usuario;
    document.getElementById("edit-usr-nombre").value = usuario.nombre;
    document.getElementById("edit-usr-apellido").value = usuario.apellido;
    document.getElementById("edit-usr-correo").value = usuario.correo;
    document.getElementById("edit-usr-telefono").value = usuario.telefono || "";
    document.getElementById("edit-usr-direccion").value = usuario.direccion || "";
    document.getElementById("edit-usr-tipo").value = usuario.tipo_usuario;
    document.getElementById("modal-editar-usuario").style.display = "flex";
}
function cerrarModalEditarUsuario() { document.getElementById("modal-editar-usuario").style.display = "none"; }