<?php
// controllers/ListaDeseosController.php

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/ListaDeseo.php';

class ListaDeseosController {
    private $db;
    private $modeloWishlist;

    public function __construct($db = null) {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->modeloWishlist = new ListaDeseo($this->db);
        if ($this->db !== null) {
            $this->db = $db;
            $this->modeloWishlist = new ListaDeseo($this->db);
        } else {
            $this->modeloWishlist = new ListaDeseo();
        }
    }

    /**
     * CREATE: Agregar un producto a la lista de deseos
     */
    public function agregarProducto($id_usuario, $id_producto) {
        try {
            $resultado = $this->modeloWishlist->agregar($id_usuario, $id_producto);
            
            if ($resultado) {
                http_response_code(201); // Creado exitosamente
                return [
                    "status" => "success", 
                    "codigo" => 201,
                    "mensaje" => "Producto agregado a la lista de deseos exitosamente."
                ];
            } else {
                http_response_code(400); // Solicitud incorrecta o ya existente
                return [
                    "status" => "error", 
                    "codigo" => 400,
                    "mensaje" => "El producto ya se encuentra en la lista de deseos o no se pudo agregar."
                ];
            }
        } catch (Exception $e) {
            http_response_code(500); // Error interno del servidor
            return [
                "status" => "error", 
                "codigo" => 500,
                "mensaje" => "Error al procesar la solicitud: " . $e->getMessage()
            ];
        }
    }

    /**
     * READ: Listar todas las listas de deseos con nombres de usuario y producto (Ideal para administradores)
     */
    public function listarTodasWishlists() {
        try {
            $resultado = $this->modeloWishlist->listarTodos();
            
            if ($resultado !== false && $resultado !== null) {
                http_response_code(200); // OK
                return [
                    "status" => "success", 
                    "codigo" => 200,
                    "mensaje" => "Se obtuvo la lista de deseos correctamente.",
                    "data" => $resultado
                ];
            } else {
                http_response_code(404); // No encontrado
                return [
                    "status" => "error", 
                    "codigo" => 404,
                    "mensaje" => "No se pudo obtener la lista de deseos.",
                    "data" => []
                ];
            }
        } catch (Exception $e) {
            http_response_code(500);
            return [
                "status" => "error", 
                "codigo" => 500,
                "mensaje" => "Error al obtener la lista de deseos: " . $e->getMessage()
            ];
        }
    }

    /**
     * READ: Listar la lista de deseos de un usuario en específico
     */
    public function listarPorUsuario($id_usuario) {
        try {
            $resultado = $this->modeloWishlist->listarPorUsuario($id_usuario);
            
            if ($resultado !== false && $resultado !== null) {
                http_response_code(200); // OK
                return [
                    "status" => "success", 
                    "codigo" => 200,
                    "mensaje" => "Se obtuvo la lista de deseos correctamente.",
                    "data" => $resultado
                ];
            } else {
                http_response_code(404); // No encontrado
                return [
                    "status" => "error", 
                    "codigo" => 404,
                    "mensaje" => "No se pudo obtener el registro.",
                    "data" => []
                ];
            }
        } catch (Exception $e) {
            http_response_code(500);
            return [
                "status" => "error", 
                "codigo" => 500,
                "mensaje" => "Error al obtener la lista de deseos: " . $e->getMessage()
            ];
        }
    }

    /**
     * UPDATE: Actualizar un registro de la lista de deseos
     */
    public function actualizarWishlist($id_wishlist, $id_usuario, $id_producto) {
        try {
            $resultado = $this->modeloWishlist->actualizar($id_wishlist, $id_usuario, $id_producto);
            
            if ($resultado) {
                http_response_code(200); // OK
                return [
                    "status" => "success", 
                    "codigo" => 200,
                    "mensaje" => "Lista de deseos actualizada correctamente."
                ];
            } else {
                http_response_code(400); // Bad Request
                return [
                    "status" => "error", 
                    "codigo" => 400,
                    "mensaje" => "No se pudo actualizar el registro."
                ];
            }
        } catch (Exception $e) {
            http_response_code(500);
            return [
                "status" => "error", 
                "codigo" => 500,
                "mensaje" => "Error al actualizar: " . $e->getMessage()
            ];
        }
    }

    /**
     * DELETE: Eliminar un producto de la lista de deseos por su ID
     */
    public function eliminarWishlist($id_wishlist) {
        try {
            $resultado = $this->modeloWishlist->eliminar($id_wishlist);
            
            if ($resultado) {
                http_response_code(200); // OK
                return [
                    "status" => "success", 
                    "codigo" => 200,
                    "mensaje" => "Producto eliminado de la lista de deseos."
                ];
            } else {
                http_response_code(404); // No encontrado
                return [
                    "status" => "error", 
                    "codigo" => 404,
                    "mensaje" => "No se pudo eliminar el registro o no existe."
                ];
            }
        } catch (Exception $e) {
            http_response_code(500);
            return [
                "status" => "error", 
                "codigo" => 500,
                "mensaje" => "Error al eliminar: " . $e->getMessage()
            ];
        }
    }
}
?>