<?php
// models/EstadoDetallePedido.php

// Requerir los modelos relacionados utilizando require_once
require_once __DIR__ . '/Pedido.php';
require_once __DIR__ . '/Producto.php';

/**
 * Modelo para la gestión de detalles de pedidos utilizando PDO y Consultas Preparadas
 */
class EstadoDetallePedido {
    private $conn;
    private $table = 'estadodetalle_pedido';

    // Propiedades del modelo correspondientes a la entidad
    public $id_detalle;
    public $id_pedido;
    public $id_producto;
    public $cantidad;
    public $precio;

    /**
     * Constructor que recibe la conexión PDO a la base de datos MySQL
     * @param PDO $db
     */
    public function __construct($db) {
        $this->conn = $db;
    }

    /**
     * READ (Todos): Obtiene la lista completa de detalles con información relacionada de productos
     * @return array
     */
    public function obtenerTodos() {
        $query = "SELECT d.*, p.nombre as producto_nombre, p.imagen 
                  FROM " . $this->table . " d
                  LEFT JOIN productos p ON d.id_producto = p.id_producto";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * READ (Uno): Obtiene un registro específico mediante su ID usando una consulta preparada
     * @param int $id_detalle
     * @return array|false
     */
    public function obtenerPorId($id_detalle) {
        $query = "SELECT d.*, p.nombre as producto_nombre, p.imagen 
                  FROM " . $this->table . " d
                  LEFT JOIN productos p ON d.id_producto = p.id_producto
                  WHERE d.id_detalle = :id_detalle LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id_detalle', $id_detalle, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    /**
     * READ (Por Pedido): Obtiene todos los detalles asociados a un ID de pedido en particular
     * @param int $id_pedido
     * @return array
     */
    public function obtenerPorPedido($id_pedido) {
        $query = "SELECT d.*, p.nombre as producto_nombre, p.imagen 
                  FROM " . $this->table . " d
                  LEFT JOIN productos p ON d.id_producto = p.id_producto
                  WHERE d.id_pedido = :id_pedido";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id_pedido', $id_pedido, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * CREATE: Inserta un nuevo registro de detalle de pedido de forma segura contra SQL Injection
     * @return bool
     */
    public function insertar() {
        $query = "INSERT INTO " . $this->table . " (id_pedido, id_producto, cantidad, precio) 
                  VALUES (:id_pedido, :id_producto, :cantidad, :precio)";
        
        $stmt = $this->conn->prepare($query);

        // Sanitización y limpieza de parámetros de entrada
        $this->id_pedido   = intval($this->id_pedido);
        $this->id_producto = intval($this->id_producto);
        $this->cantidad    = intval($this->cantidad);
        $this->precio      = floatval($this->precio);

        // Enlace de parámetros seguros con tipos de datos definidos
        $stmt->bindParam(':id_pedido', $this->id_pedido, PDO::PARAM_INT);
        $stmt->bindParam(':id_producto', $this->id_producto, PDO::PARAM_INT);
        $stmt->bindParam(':cantidad', $this->cantidad, PDO::PARAM_INT);
        $stmt->bindParam(':precio', $this->precio);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    /**
     * UPDATE: Actualiza un registro existente mediante una consulta preparada
     * @return bool
     */
    public function actualizar() {
        $query = "UPDATE " . $this->table . " 
                  SET id_pedido = :id_pedido, 
                      id_producto = :id_producto, 
                      cantidad = :cantidad, 
                      precio = :precio 
                  WHERE id_detalle = :id_detalle";

        $stmt = $this->conn->prepare($query);

        // Limpieza y tipado seguro
        $this->id_pedido   = intval($this->id_pedido);
        $this->id_producto = intval($this->id_producto);
        $this->cantidad    = intval($this->cantidad);
        $this->precio      = floatval($this->precio);
        $this->id_detalle  = intval($this->id_detalle);

        // Enlace seguro de parámetros
        $stmt->bindParam(':id_pedido', $this->id_pedido, PDO::PARAM_INT);
        $stmt->bindParam(':id_producto', $this->id_producto, PDO::PARAM_INT);
        $stmt->bindParam(':cantidad', $this->cantidad, PDO::PARAM_INT);
        $stmt->bindParam(':precio', $this->precio);
        $stmt->bindParam(':id_detalle', $this->id_detalle, PDO::PARAM_INT);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    /**
     * DELETE: Elimina un registro de detalle de pedido de forma segura por su ID
     * @param int $id_detalle
     * @return bool
     */
    public function eliminar($id_detalle) {
        $query = "DELETE FROM " . $this->table . " WHERE id_detalle = :id_detalle";
        
        $stmt = $this->conn->prepare($query);
        $id_detalle = intval($id_detalle);
        $stmt->bindParam(':id_detalle', $id_detalle, PDO::PARAM_INT);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }
}
?>