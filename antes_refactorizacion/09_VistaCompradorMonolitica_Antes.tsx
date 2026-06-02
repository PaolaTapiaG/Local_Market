// BAD SMELL: componente monolitico.
// La vista maneja busqueda, mapa, carrito, favoritos,
// checkout, resenas, seleccion de producto y renderizado.

import { useState } from "react";

type Product = { id: number; name: string; price: number; category: string };

export function BuyerMarketplaceView() {
  const [products] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<number[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  function addToCart(productId: number) {
    setCart((current) => [...current, productId]);
  }

  function toggleFavorite(productId: number) {
    setFavoriteIds((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
    );
  }

  async function checkout() {
    // Crea pedido, calcula entrega y genera pago.
  }

  return (
    <main>
      <header>
        <h1>Mercado Local</h1>
        <input value={search} onChange={(event) => setSearch(event.target.value)} />
      </header>

      <section><h2>Mapa</h2><div id="map">Leaflet y rutas</div></section>

      <section>
        {filteredProducts.map((product) => (
          <article key={product.id}>
            <h3>{product.name}</h3>
            <strong>{product.price}</strong>
            <button onClick={() => setSelectedProduct(product)}>Detalle</button>
            <button onClick={() => addToCart(product.id)}>Agregar</button>
            <button onClick={() => toggleFavorite(product.id)}>Favorito</button>
          </article>
        ))}
      </section>

      <aside>
        <p>Total items: {cart.length}</p>
        <button onClick={checkout}>Comprar</button>
      </aside>

      {selectedProduct && <section><h2>{selectedProduct.name}</h2></section>}
    </main>
  );
}
