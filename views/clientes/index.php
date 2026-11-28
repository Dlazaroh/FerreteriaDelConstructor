<?php
// views/clientes/index.php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// 1. Cargar configuración y dependencias antes de cualquier redirección
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../controllers/ProductosController.php';
require_once __DIR__ . '/../../controllers/ListaDeseosController.php';

// 2. Validación de seguridad estricta: solo clientes autenticados
if (!isset($_SESSION['tipo_usuario']) || $_SESSION['tipo_usuario'] !== 'cliente') {
    header("Location: " . BASE_URL . "views/usuarios.php?action=login");
    exit();
}

$productosController = new ProductosController();
$listaDeseosController = new ListaDeseosController();

// Obtener el ID del usuario actual desde la sesión
$id_usuario_actual = intval($_SESSION['id_usuario'] ?? $_SESSION['user_id'] ?? 0);

// 3. Procesar la acción de guardar en deseos si se recibe por URL desde app.js
if (isset($_GET['action']) && $_GET['action'] === 'agregar_deseo' && isset($_GET['id_producto'])) {
    $id_producto_deseo = intval($_GET['id_producto']);
    if ($id_usuario_actual > 0 && $id_producto_deseo > 0) {
        try {
            $listaDeseosController->agregarProducto($id_usuario_actual, $id_producto_deseo);
        } catch (Exception $e) {
            // Manejo silencioso si ya existe en base de datos
        }
    }
    header("Location: " . BASE_URL . "views/clientes/ListaDeseos.php");
    exit();
}

// 4. Obtener categorías y productos usando el controlador
try {
    $database = new Database();
    $db = $database->getConnection();
    
    $stmtCat = $db->query("SELECT id_categoria, descripcion FROM categorias ORDER BY descripcion ASC");
    $categorias = $stmtCat->fetchAll(PDO::FETCH_ASSOC);

    $productos = $productosController->listarProductos() ?? [];
} catch (Exception $e) {
    $categorias = [];
    $productos = [];
}

include_once __DIR__ . '/../layouts/header.php';
?>

<div class="cliente-dashboard" style="max-width: 1200px; margin: 0 auto; padding: 1rem;">
    
    <!-- Sección de Bienvenida -->
    <div style="background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 2rem;">
        <h1 style="color: #0f172a; margin: 0 0 0.5rem 0; font-size: 1.75rem;">¡Bienvenido, <?= htmlspecialchars($_SESSION['usuario'] ?? 'Cliente'); ?>!</h1>
        <p style="color: #64748b; margin: 0;">Explora nuestro catálogo de herramientas y materiales, busca lo que necesitas, agrégalo al carrito o guárdalo en tu lista de deseos.</p>
    </div>

    <!-- Barra de Búsqueda y Filtros (IDs vinculados a app.js) -->
    <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 2rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between;">
        
        <!-- Input de Búsqueda -->
        <div style="flex: 1; min-width: 250px;">
            <label for="busqueda" style="display: block; font-size: 0.85rem; font-weight: 600; color: #374151; margin-bottom: 0.3rem;">Buscar producto:</label>
            <input type="text" id="busqueda" placeholder="Ej. Taladro, martillo, cemento..." style="width: 100%; padding: 0.65rem; border: 1px solid #d1d5db; border-radius: 6px;">
        </div>

        <!-- Filtro por Categoría -->
        <div style="min-width: 200px;">
            <label for="filtro-categoria" style="display: block; font-size: 0.85rem; font-weight: 600; color: #374151; margin-bottom: 0.3rem;">Categoría:</label>
            <select id="filtro-categoria" style="width: 100%; padding: 0.65rem; border: 1px solid #d1d5db; border-radius: 6px; background: white;">
                <option value="">Todas las categorías</option>
                <?php foreach ($categorias as $cat): ?>
                    <option value="<?= $cat['id_categoria']; ?>"><?= htmlspecialchars($cat['descripcion']); ?></option>
                <?php endforeach; ?>
            </select>
        </div>

        <!-- Filtro por Precio Máximo -->
        <div style="min-width: 220px;">
            <label for="filtro-precio" style="display: block; font-size: 0.85rem; font-weight: 600; color: #374151; margin-bottom: 0.3rem;">
                Precio Máximo: <span id="precio-max-val" style="color: #2563eb; font-weight: bold;">Q.2200</span>
            </label>
            <input type="range" id="filtro-precio" min="0" max="2200" step="10" value="2200" style="width: 100%; cursor: pointer;">
        </div>

    </div>

    <!-- Grilla de Productos -->
    <section class="catalog-content">
        <div class="catalog-header-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
            <h2 class="section-title" style="margin: 0; font-size: 1.25rem; color: #0f172a;">Catálogo de Productos</h2>
            <span class="product-count" id="product-count" style="color: #64748b; font-size: 0.9rem;"><?= count($productos); ?> productos disponibles</span>
        </div>

        <?php if (!empty($productos)): ?>
            <div class="product-grid" id="product-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
                <?php foreach ($productos as $prod): ?>
                    <?php 
                        $nombreImagen = !empty($prod['imagen']) ? basename($prod['imagen']) : 'Taladro-Atornillador-Inalambrico.png';
                        $enStock = intval($prod['cantidad']) > 0;
                    ?>
                    <article class="product-card" 
                             data-nombre="<?= htmlspecialchars(strtolower($prod['nombre'] ?? '')); ?>"
                             data-categoria="<?= htmlspecialchars($prod['id_categoria'] ?? ''); ?>"
                             data-precio="<?= floatval($prod['precio'] ?? 0); ?>"
                             style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; padding: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                        
                        <!-- Contenedor de Imagen -->
                        <div class="product-image-container" style="width: 100%; height: 180px; background: #f8fafc; display: flex; align-items: center; justify-content: center; border-radius: 6px; overflow: hidden; margin-bottom: 1rem;">
                            <?php if (!empty($prod['imagen'])): ?>
                                <img src="<?= BASE_URL; ?>assets/imgs/<?= htmlspecialchars($nombreImagen); ?>" alt="<?= htmlspecialchars($prod['nombre']); ?>" class="product-img" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                            <?php else: ?>
                                <div class="product-img-placeholder" style="color: #94a3b8; font-size: 0.85rem;">Sin Imagen</div>
                            <?php endif; ?>
                        </div>

                        <!-- Información del Producto -->
                        <div class="product-info" style="display: flex; flex-direction: column; flex-grow: 1; justify-content: space-between;">
                            <div>
                                <h4 class="product-name" style="font-size: 1rem; font-weight: 600; color: #0f172a; margin: 0 0 0.5rem 0;"><?= htmlspecialchars($prod['nombre']); ?></h4>
                                <p class="product-description" style="font-size: 0.85rem; color: #64748b; margin: 0 0 1rem 0;"><?= htmlspecialchars(substr($prod['descripcion'] ?? '', 0, 80)); ?>...</p>
                                <div class="product-meta" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                    <span class="product-price" style="font-size: 1.1rem; font-weight: bold; color: #2563eb;">Q.<?= number_format($prod['precio'], 2); ?></span>
                                    <span class="product-stock <?= $enStock ? 'in-stock' : 'out-stock'; ?>" style="font-size: 0.75rem; font-weight: 500; color: <?= $enStock ? '#059669' : '#dc2626'; ?>;">
                                        <?= $enStock ? 'Stock: ' . $prod['cantidad'] : 'Agotado'; ?>
                                    </span>
                                </div>
                            </div>
                            
                            <!-- Botones de Acción No Intrusivos (Delegados a app.js mediante clases y data-*) -->
                            <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: auto;">
                                <?php if ($enStock): ?>
                                    <button type="button" 
                                            class="btn btn-dark btn-agregar" 
                                            data-id="<?= $prod['id_producto']; ?>"
                                            data-nombre="<?= htmlspecialchars($prod['nombre'], ENT_QUOTES); ?>"
                                            data-precio="<?= floatval($prod['precio']); ?>"
                                            data-imagen="<?= htmlspecialchars($nombreImagen, ENT_QUOTES); ?>"
                                            data-stock="<?= intval($prod['cantidad']); ?>"
                                            style="width: 100%; padding: 0.6rem; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 0.9rem;">
                                        🛒 Añadir al Carrito
                                    </button>
                                <?php else: ?>
                                    <button type="button" class="btn btn-disabled" style="width: 100%; padding: 0.6rem; background: #e2e8f0; color: #94a3b8; border: none; border-radius: 6px; cursor: not-allowed; font-size: 0.9rem;" disabled>No disponible</button>
                                <?php endif; ?>

                                <button type="button" 
                                        class="btn btn-outline btn-guardar" 
                                        data-id="<?= $prod['id_producto']; ?>"
                                        data-nombre="<?= htmlspecialchars($prod['nombre'], ENT_QUOTES); ?>"
                                        data-precio="<?= floatval($prod['precio']); ?>"
                                        data-imagen="<?= htmlspecialchars($nombreImagen, ENT_QUOTES); ?>"
                                        data-descripcion="<?= htmlspecialchars($prod['descripcion'] ?? '', ENT_QUOTES); ?>"
                                        style="display: block; width: 100%; text-align: center; padding: 0.5rem; background: white; color: #475569; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 0.85rem; box-sizing: border-box;">
                                    ❤️ Guardar en Deseos
                                </button>
                            </div>
                        </div>

                    </article>
                <?php endforeach; ?>
            </div>
            
            <!-- Estado vacío dinámico controlado por app.js -->
            <div id="empty-filter-state" style="display: none; text-align: center; padding: 3rem; background: white; border-radius: 8px; margin-bottom: 3rem;">
                <p style="color: #64748b; margin-bottom: 1rem;">No se encontraron productos que coincidan con los filtros seleccionados.</p>
                <button type="button" id="reset-filters" class="btn btn-primary" style="padding: 0.5rem 1rem; background: #2563eb; color: white; border: none; border-radius: 6px; cursor: pointer;">Restablecer filtros</button>
            </div>

        <?php else: ?>
            <div class="empty-state" style="text-align: center; padding: 3rem; background: white; border-radius: 8px;">
                <p style="color: #64748b; margin-bottom: 1rem;">No hay productos disponibles en el sistema actualmente.</p>
            </div>
        <?php endif; ?>
    </section>

</div>

<!-- Configuración global inyectada para consumo seguro de rutas en app.js -->
<script>
    const AppConfig = {
        baseUrl: "<?= BASE_URL; ?>"
    };
</script>

<?php 
include_once __DIR__ . '/../layouts/footer.php'; 
?>