<?php
// views/clientes/ListaDeseos.php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../controllers/ListaDeseosController.php';

// Validación de seguridad estricta RBAC para clientes
$es_cliente = isset($_SESSION['id_usuario']) && (($_SESSION['tipo_usuario'] ?? '') === 'cliente');

if (!$es_cliente) {
    header("Location: " . BASE_URL . "views/usuarios.php?action=login");
    exit();
}

$listaDeseosController = new ListaDeseosController();
$id_usuario = intval($_SESSION['id_usuario']);

// Procesar la eliminación de forma segura y opcionalmente redirigir al carrito
if (isset($_GET['action']) && $_GET['action'] === 'eliminar' && isset($_GET['id'])) {
    $id_deseo = intval($_GET['id']);
    if ($id_usuario > 0 && $id_deseo > 0) {
        try {
            $listaDeseosController->eliminarWishlist($id_deseo);
        } catch (Exception $e) {
            // Manejo silencioso de excepciones en backend
        }
    }
    
    // Si la petición no es asíncrona pura, evaluamos redirección
    if (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') {
        exit(); // Si es AJAX, terminamos la ejecución aquí
    }

    if (isset($_GET['redirect']) && $_GET['redirect'] === 'carrito') {
        header("Location: " . BASE_URL . "views/clientes/carrito.php");
    } else {
        header("Location: " . BASE_URL . "views/clientes/ListaDeseos.php");
    }
    exit();
}

$productosDeseados = [];
try {
    $respuesta = $listaDeseosController->listarPorUsuario($id_usuario);
    if (is_array($respuesta)) {
        $productosDeseados = $respuesta['data'] ?? $respuesta;
        if (!is_array($productosDeseados)) {
            $productosDeseados = [];
        }
    }
} catch (Exception $e) {
    $productosDeseados = [];
}

include_once __DIR__ . '/../layouts/header.php';
?>

<main class="container" style="padding: 2.5rem 1.5rem; max-width: 1200px; margin: 0 auto;">
    <div style="margin-bottom: 2rem;">
        <h2 style="color: #111827; margin-bottom: 0.5rem;">Mi Lista de Deseos</h2>
        <p style="color: #4b5563; margin: 0;">Transfiere tus herramientas y materiales guardados directamente al carrito de compras.</p>
    </div>

    <div style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden;">
        <div style="overflow-x: auto;">
            <table class="modern-table" style="width: 100%; border-collapse: collapse; text-align: left;">
                <thead>
                    <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #475569; font-size: 0.85rem; text-transform: uppercase;">
                        <th style="padding: 1rem; text-align: center;">Imagen</th>
                        <th style="padding: 1rem;">Producto</th>
                        <th style="padding: 1rem;">Usuario</th>
                        <th style="padding: 1rem;">Precio</th>
                        <th style="padding: 1rem; text-align: right;">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if (empty($productosDeseados)): ?>
                        <tr>
                            <td colspan="5" style="text-align: center; color: #94a3b8; padding: 3rem;">
                                Tu lista de deseos está vacía actualmente. <br>
                                <a href="<?= BASE_URL; ?>views/clientes/index.php" style="color: #2563eb; text-decoration: underline; font-weight: 600; margin-top: 0.5rem; display: inline-block;">Explorar el catálogo &rarr;</a>
                            </td>
                        </tr>
                    <?php else: ?>
                        <?php foreach ($productosDeseados as $item): ?>
                            <?php 
                                $nombreImagen = !empty($item['imagen']) ? basename($item['imagen']) : 'Taladro-Atornillador-Inalambrico.png';
                                $imgRuta = BASE_URL . 'assets/imgs/' . $nombreImagen;
                                
                                $nombreProd = htmlspecialchars(
                                    $item['nombre_producto'] ?? $item['descripcion'] ?? 'Producto'
                                );
                                
                                $nombreUsuario = htmlspecialchars(
                                    trim(($item['nombre_usuario'] ?? $_SESSION['nombre'] ?? '') . ' ' . ($item['usuario_apellido'] ?? $_SESSION['apellido'] ?? ''))
                                );
                                if (empty($nombreUsuario)) {
                                    $nombreUsuario = htmlspecialchars($_SESSION['usuario'] ?? 'Cliente');
                                }

                                $precio = floatval($item['precio'] ?? 0);
                                $idProd = $item['id_producto'] ?? 0;
                                $idDeseo = $item['id_wishlist'] ?? $item['id_deseo'] ?? 0;
                            ?>
                            <tr style="border-bottom: 1px solid #e2e8f0;" 
                                data-id-producto="<?= $idProd; ?>"
                                data-nombre="<?= $nombreProd; ?>"
                                data-precio="<?= $precio; ?>"
                                data-imagen="<?= $nombreImagen; ?>">
                                
                                <td style="padding: 1rem; text-align: center; width: 80px;">
                                    <img src="<?= $imgRuta; ?>" alt="<?= $nombreProd; ?>" style="width: 50px; height: 50px; object-fit: contain; border-radius: 4px; background: #f1f5f9;" onerror="this.src='<?= BASE_URL; ?>assets/imgs/Taladro-Atornillador-Inalambrico.png'">
                                </td>
                                
                                <td style="padding: 1rem; font-weight: 600; color: #1e293b;">
                                    <?= $nombreProd; ?>
                                </td>
                                
                                <td style="padding: 1rem; color: #64748b;">
                                    <?= $nombreUsuario; ?>
                                </td>
                                
                                <td style="padding: 1rem; font-weight: 600; color: #2563eb;">
                                    Q.<?= number_format($precio, 2); ?>
                                </td>
                                
                                <td style="padding: 1rem; text-align: right; white-space: nowrap;">
                                    <!-- Botón Enviar al carrito -->
                                    <button type="button" 
                                            class="btn-modern btn-modern-primary btn-mover-carrito" 
                                            id="btn-mover-carrito-<?= $idDeseo; ?>"
                                            data-id="<?= $idProd; ?>" 
                                            data-nombre="<?= htmlspecialchars($nombreProd, ENT_QUOTES); ?>" 
                                            data-precio="<?= $precio; ?>" 
                                            data-imagen="<?= $nombreImagen; ?>"
                                            data-wishlist-id="<?= $idDeseo; ?>"
                                            style="padding: 0.4rem 0.8rem; font-size: 0.85rem; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">
                                        Enviar al carrito 🛒
                                    </button>
                                    
                                    <!-- Botón Borrar de la lista -->
                                    <button type="button" 
                                            id="btn-borrar-deseo-<?= $idDeseo; ?>"
                                            class="btn-borrar-deseo"
                                            data-id="<?= $idProd; ?>"
                                            data-wishlist-id="<?= $idDeseo; ?>"
                                            style="background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; padding: 0.4rem 0.6rem; border-radius: 4px; font-size: 0.85rem; cursor: pointer;" 
                                            title="Eliminar de la lista">
                                        Borrar de la lista 🗑️
                                    </button>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>

    <div style="margin-top: 2rem;">
        <a href="<?= BASE_URL; ?>views/clientes/index.php" class="btn btn-outline" style="text-decoration: none; padding: 0.6rem 1.2rem; border: 1px solid #d1d5db; border-radius: 4px; color: #374151; background: white;">&larr; Volver al catálogo principal</a>
    </div>
</main>

<script>
    const AppConfig = {
        baseUrl: "<?= BASE_URL; ?>"
    };
</script>

<script src="<?= BASE_URL; ?>assets/js/app.js"></script>
</body>
</html>