<?php
// views/clientes/carrito.php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../controllers/UsuariosController.php';
require_once __DIR__ . '/../../controllers/ProductosController.php';
require_once __DIR__ . '/../../controllers/EstadoDetallePedidoController.php';
require_once __DIR__ . '/../../controllers/PedidosController.php';

// Inicialización opcional del controlador de usuarios para soporte de RBAC
$usuariosController = new UsuariosController();

// Validación de seguridad estricta basada en Roles (RBAC) para clientes autenticados
$usuario_autenticado = isset($_SESSION['usuario']);
$es_cliente = $usuario_autenticado && (isset($_SESSION['tipo_usuario']) && $_SESSION['tipo_usuario'] === 'cliente');

// Doble validación estricta de acceso
if (!$es_cliente) {
    header("Location: " . BASE_URL . "views/usuarios.php?action=login");
    exit();
}

include_once __DIR__ . '/../layouts/header.php';
?>

<div class="cart-wrapper">
    <h1 class="cart-header-title">🛒 Carrito de Compras</h1>
    
    <div class="cart-layout-grid">
        
        <!-- Sección de Listado de Productos -->
        <div class="cart-items-container">
            <div class="cart-table-card">
                <div style="overflow-x: auto;">
                    <table class="modern-table">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Precio Unitario</th>
                                <th>Cantidad</th>
                                <th>Subtotal</th>
                                <th style="text-align: right;">Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tabla-carrito-body">
                            <!-- Renderizado dinámico desde el script general -->
                            <tr>
                                <td colspan="5" style="text-align: center; color: #94a3b8; padding: 2rem;">Cargando tu carrito...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div class="cart-actions-bar">
                    <a href="<?= BASE_URL; ?>views/clientes/index.php" class="btn-modern btn-modern-outline" style="width: auto; padding: 0.5rem 1rem; font-size: 0.85rem;">← Seguir Comprando</a>
                    <button type="button" class="btn-modern btn-modern-danger-outline" id="btn-vaciar-carrito">🗑️ Vaciar Carrito</button>
                </div>
            </div>
        </div>

        <!-- Sección de Resumen y Pago -->
        <div class="cart-summary-container">
            <div class="summary-card">
                <h3 class="summary-title">Resumen del Pedido</h3>
                
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span id="total-general" style="font-weight: 600; color: #334155;">Q.0.00</span>
                </div>

                <div class="summary-row total-row">
                    <span>Total a Pagar</span>
                    <span id="total-general-final" style="color: #2563eb;">Q.0.00</span>
                </div>

                <div style="margin-top: 1.5rem;">
                    <?php if ($es_cliente): ?>
                        <button type="button" class="btn-modern btn-modern-primary" id="btn-checkout">Continuar con la Compra</button>
                    <?php else: ?>
                        <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; padding: 0.85rem; border-radius: 8px; font-size: 0.85rem; text-align: center; margin-bottom: 1rem;">
                            Debes <a href="<?= BASE_URL; ?>views/usuarios.php?action=login" style="color: #2563eb; font-weight: 600; text-decoration: underline;">iniciar sesión</a> con una cuenta de cliente para completar tu pedido de forma segura.
                        </div>
                        <a href="<?= BASE_URL; ?>views/usuarios.php?action=login" class="btn-modern btn-modern-dark">Iniciar Sesión para Comprar</a>
                    <?php endif; ?>
                </div>
            </div>
        </div>

    </div>
</div>
<?php 
include_once __DIR__ . '/../layouts/footer.php'; 
?>

<script>
    const AppConfig = {
        baseUrl: "<?= BASE_URL; ?>"
    };
</script>
