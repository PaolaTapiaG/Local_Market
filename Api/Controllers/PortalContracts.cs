using Infraestructura.Persistence;

namespace Api.Controllers;

public interface ISellerProfileRequest
{
    bool VendedorConTienda { get; }
    string? NombreTienda { get; }
    string? DescripcionTienda { get; }
    string? DireccionTexto { get; }
    string? Ciudad { get; }
    string? Departamento { get; }
    string? TelefonoContacto { get; }
    decimal? Latitud { get; }
    decimal? Longitud { get; }
    string? QrPagoUrl { get; }
    string? HorariosEntrega { get; }
    string? TiposPagoAceptados { get; }
    bool EntregaDomicilio { get; }
    bool RecojoEnTienda { get; }
}

public sealed record PortalResumenResponse(
    IReadOnlyCollection<RolPgRegistro> Roles,
    IReadOnlyCollection<UsuarioPgRegistro> Usuarios,
    IReadOnlyCollection<UsuarioRolPgRegistro> UsuarioRoles,
    IReadOnlyCollection<DireccionUsuarioPgRegistro> DireccionesUsuario,
    IReadOnlyCollection<TiendaPgRegistro> Tiendas,
    IReadOnlyCollection<CategoriaPgRegistro> Categorias,
    IReadOnlyCollection<ProductoPgRegistro> Productos,
    IReadOnlyCollection<ProductoImagenPgRegistro> ProductoImagenes,
    IReadOnlyCollection<CarritoPgRegistro> Carritos,
    IReadOnlyCollection<CarritoDetallePgRegistro> CarritoDetalles,
    IReadOnlyCollection<PedidoPgRegistro> Pedidos,
    IReadOnlyCollection<PedidoTiendaPgRegistro> PedidoTiendas,
    IReadOnlyCollection<PedidoDetallePgRegistro> PedidoDetalles,
    IReadOnlyCollection<MetodoPagoPgRegistro> MetodosPago,
    IReadOnlyCollection<PagoPgRegistro> Pagos,
    IReadOnlyCollection<EntregaPgRegistro> Entregas,
    IReadOnlyCollection<ResenaPgRegistro> Resenas,
    IReadOnlyCollection<FavoritoPgRegistro> Favoritos);

public sealed record CrearProductoVendedorRequest(
    long IdUsuario,
    long? IdTienda,
    string NombreProducto,
    string? Descripcion,
    decimal Precio,
    int Stock,
    string? UnidadMedida,
    string? Categoria,
    string? UrlImagen,
    bool VendedorConTienda,
    string? NombreTienda,
    string? DescripcionTienda,
    string? DireccionTexto,
    string? Ciudad,
    string? Departamento,
    string? TelefonoContacto,
    decimal? Latitud,
    decimal? Longitud,
    string? QrPagoUrl,
    string? HorariosEntrega,
    string? TiposPagoAceptados,
    bool EntregaDomicilio,
    bool RecojoEnTienda) : ISellerProfileRequest;

public sealed record GuardarPerfilVendedorRequest(
    long IdUsuario,
    long? IdTienda,
    bool VendedorConTienda,
    string? NombreTienda,
    string? DescripcionTienda,
    string? DireccionTexto,
    string? Ciudad,
    string? Departamento,
    string? TelefonoContacto,
    decimal? Latitud,
    decimal? Longitud,
    string? QrPagoUrl,
    string? HorariosEntrega,
    string? TiposPagoAceptados,
    bool EntregaDomicilio,
    bool RecojoEnTienda) : ISellerProfileRequest;

public sealed record GuardarPerfilUsuarioRequest(
    long IdUsuario,
    string Nombres,
    string? Apellidos,
    string Email,
    string? Telefono,
    string? FotoPerfilUrl);

public sealed record CrearPedidoCompradorRequest(
    long IdUsuario,
    long IdProducto,
    int Cantidad,
    string TipoEntrega,
    decimal? DistanciaKm,
    long? IdMetodoPago);

public sealed record CrearPedidoCompradorResponse(
    long IdPedido,
    long IdPedidoTienda,
    decimal Subtotal,
    decimal CostoEnvio,
    decimal Total,
    string MetodoPago,
    string ReferenciaPago,
    string? QrDataUrl,
    string ComprobanteUrl,
    string Mensaje);

public sealed record CrearPedidoCarritoCompradorRequest(
    long IdUsuario,
    string TipoEntrega,
    decimal? DistanciaKm,
    long? IdMetodoPago,
    IReadOnlyCollection<CarritoProductoRequest> Items);

public sealed record CarritoProductoRequest(long IdProducto, int Cantidad);

public sealed record CrearPedidoCarritoCompradorResponse(
    long IdCarrito,
    long IdPedido,
    IReadOnlyCollection<PedidoTiendaCarritoResponse> PedidosTienda,
    IReadOnlyCollection<PagoTiendaCarritoResponse> PagosTienda,
    IReadOnlyCollection<PedidoCarritoDetalleResponse> Detalles,
    decimal Subtotal,
    decimal CostoEnvio,
    decimal Total,
    string MetodoPago,
    string ReferenciaPago,
    string? QrDataUrl,
    string ComprobanteUrl,
    string Mensaje);

public sealed record PedidoTiendaCarritoResponse(
    long IdPedidoTienda,
    long IdTienda,
    decimal SubtotalTienda,
    decimal CostoEnvioTienda,
    decimal TotalTienda);

public sealed record PagoTiendaCarritoResponse(
    long IdPago,
    long IdPedidoTienda,
    long IdTienda,
    decimal Monto,
    string EstadoPago,
    string ReferenciaPago,
    string? QrDataUrl,
    string ComprobanteUrl);

public sealed record PedidoCarritoDetalleResponse(
    long IdProducto,
    string NombreProducto,
    int Cantidad,
    decimal PrecioUnitario,
    decimal Subtotal);

public sealed record ConfirmarEntregaRequest(long IdUsuario);

public sealed record ConfirmarEntregaResponse(
    long IdPedido,
    long IdPedidoTienda,
    string EstadoEntrega,
    string EstadoPago,
    string Mensaje);

public sealed record FavoritoCompradorRequest(long IdUsuario, long IdProducto);

public sealed record CrearResenaCompradorRequest(
    long IdUsuario,
    long? IdProducto,
    long? IdTienda,
    int Calificacion,
    string? Comentario);

public sealed record ConfirmarPagoVendedorRequest(long IdUsuario, string? Observacion);

public sealed record GuardarQrPagoVendedorRequest(long IdUsuario, long? IdTienda, string? QrPagoUrl);

public sealed record ConfirmarPagoVendedorResponse(
    long IdPago,
    long IdPedido,
    string EstadoPago,
    string EstadoPedido,
    DateTime? FechaConfirmado,
    string Mensaje);

public sealed record ActualizarEstadoPedidoVendedorRequest(long IdUsuario, string EstadoTienda);

public sealed record ActualizarEstadoPedidoVendedorResponse(
    long IdPedido,
    long IdPedidoTienda,
    string EstadoPedido,
    string EstadoTienda,
    string EstadoEntrega,
    string Mensaje);

public sealed record CrearProductoVendedorResponse(long IdProducto, long IdTienda, long IdCategoria, string UrlImagen);

public sealed record SubirImagenProductoVendedorResponse(string UrlImagen);

public sealed record EditarProductoVendedorRequest(
    long IdUsuario,
    long IdProducto,
    long? IdTienda,
    string? NombreProducto,
    string? Descripcion,
    decimal? Precio,
    int? Stock,
    string? UnidadMedida);

public sealed record EditarProductoVendedorResponse(
    long IdProducto,
    string NombreProducto,
    decimal Precio,
    int Stock,
    string? UrlImagen,
    string Estado,
    string Mensaje);
