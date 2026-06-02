// BAD SMELL: hook inflado.
// Un solo hook maneja estado base, filtros, carrito, favoritos,
// pagos, resenas, derivados, ubicacion y acciones.

import { useMemo, useState } from "react";

type Product = { id: number; name: string; price: number; category: string };
type CartItem = { productId: number; quantity: number };

export function useBuyerState() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("TODAS");
  const [paymentMethod, setPaymentMethod] = useState("QR_LOCAL");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "TODAS" || product.category === category)
    );
  }, [products, search, category]);

  const total = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product?.price ?? 0) * item.quantity;
    }, 0);
  }, [cart, products]);

  function addToCart(productId: number) {
    setCart((current) => [...current, { productId, quantity: 1 }]);
  }

  function toggleFavorite(productId: number) {
    setFavorites((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
    );
  }

  async function checkout() {
    // Crea pedido, calcula entrega, llama API y procesa pago.
  }

  async function publishReview(productId: number) {
    // Valida y envia resena.
  }

  return {
    products, setProducts, cart, favorites, search, setSearch, category, setCategory,
    paymentMethod, setPaymentMethod, reviewText, setReviewText, rating, setRating,
    filteredProducts, total, addToCart, toggleFavorite, checkout, publishReview
  };
}
