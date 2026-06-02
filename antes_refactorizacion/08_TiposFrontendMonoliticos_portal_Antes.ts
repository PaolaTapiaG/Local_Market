// BAD SMELL: archivo de tipos monolitico.
// Mezcla entidades, autenticacion, requests, respuestas y tipos de UI.

export type Usuario = { id: number; nombre: string; email: string; rol: "CLIENTE" | "VENDEDOR" | "ADMIN" };
export type Tienda = { id: number; idUsuario: number; nombre: string; descripcion: string; latitud: number; longitud: number };
export type Producto = { id: number; idTienda: number; nombre: string; descripcion: string; precio: number; stock: number; categoria: string; imagenUrl?: string };
export type Pedido = { id: number; idUsuario: number; estado: string; total: number; fechaCreacion: string };
export type Pago = { id: number; idPedido: number; metodo: string; estado: string; total: number; referencia: string };

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = { nombre: string; email: string; password: string; rol: string };

export type CheckoutRequest = {
  idUsuario: number;
  items: { idProducto: number; cantidad: number }[];
  metodoPago: string;
  direccionEntrega: string;
};

export type ProductPublicationRequest = {
  idVendedor: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
};

export type ReviewRequest = { idUsuario: number; idProducto: number; puntuacion: number; comentario: string };
export type PortalResumenResponse = { tiendas: Tienda[]; productos: Producto[]; categorias: string[] };
