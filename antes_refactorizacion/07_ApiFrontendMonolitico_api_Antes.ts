// BAD SMELL: modulo API monolitico.
// Un solo archivo concentra auth, catalogo, comprador, vendedor,
// checkout, pagos, resenas, imagenes y errores HTTP.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5182/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export const login = (email: string, password: string) =>
  request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const register = (data: unknown) =>
  request("/auth/register", { method: "POST", body: JSON.stringify(data) });

export const getPortalResumen = () => request("/portal/resumen");
export const getBuyerProfile = (idUsuario: number) => request(`/portal/comprador/perfil?idUsuario=${idUsuario}`);
export const addFavorite = (idUsuario: number, idProducto: number) =>
  request("/portal/comprador/favoritos", { method: "POST", body: JSON.stringify({ idUsuario, idProducto }) });

export const getSellerProfile = (idUsuario: number) => request(`/portal/vendedor/perfil?idUsuario=${idUsuario}`);
export const publishProduct = (data: unknown) =>
  request("/portal/vendedor/productos", { method: "POST", body: JSON.stringify(data) });

export const checkout = (data: unknown) =>
  request("/portal/checkout", { method: "POST", body: JSON.stringify(data) });

export const confirmLocalQrPayment = (idPago: number) =>
  request(`/pagos/qr-local/${idPago}/confirmar`, { method: "POST" });
