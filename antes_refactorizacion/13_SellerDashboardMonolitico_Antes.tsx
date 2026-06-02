// BAD SMELL: dashboard vendedor monolitico.
// Mezcla pedidos, productos, pagos, metricas, formularios y navegacion.

import { useState } from "react";

type Order = { id: number; status: string; total: number };
type Product = { id: number; name: string; stock: number };

export function SellerDashboardView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products] = useState<Product[]>([]);
  const [productName, setProductName] = useState("");
  const [stock, setStock] = useState(0);

  async function publishProduct() {
    // Valida formulario, guarda producto, sube imagen y actualiza dashboard.
  }

  async function updateOrderStatus(orderId: number, status: string) {
    setOrders((current) =>
      current.map((order) => order.id === orderId ? { ...order, status } : order)
    );
  }

  async function confirmPayment(orderId: number) {
    // Confirma QR, cambia pago a PAGADO y actualiza pedido.
  }

  return (
    <main>
      <h1>Panel del vendedor</h1>

      <section>
        <input value={productName} onChange={(event) => setProductName(event.target.value)} />
        <input type="number" value={stock} onChange={(event) => setStock(Number(event.target.value))} />
        <button onClick={publishProduct}>Publicar</button>
      </section>

      <section>
        {orders.map((order) => (
          <article key={order.id}>
            <p>Pedido #{order.id}</p>
            <p>{order.status}</p>
            <button onClick={() => updateOrderStatus(order.id, "EN_PREPARACION")}>Preparar</button>
            <button onClick={() => confirmPayment(order.id)}>Confirmar pago</button>
          </article>
        ))}
      </section>

      <section>
        {products.map((product) => (
          <article key={product.id}>{product.name} - Stock: {product.stock}</article>
        ))}
      </section>
    </main>
  );
}
