using System.Text.Json.Serialization;

namespace Infraestructura.Persistence;

public sealed class RolPgRegistro
{
    public long IdRol { get; set; }
    public string NombreRol { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
}

public sealed class UsuarioPgRegistro
{
    public long IdUsuario { get; set; }
    public string Nombres { get; set; } = string.Empty;
    public string? Apellidos { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? Telefono { get; set; }
    public string? FotoPerfilUrl { get; set; }
    [JsonIgnore]
    public string PasswordHash { get; set; } = string.Empty;
    public string Estado { get; set; } = string.Empty;
    public DateTime FechaRegistro { get; set; }
}

public sealed class UsuarioRolPgRegistro
{
    public long IdUsuario { get; set; }
    public long IdRol { get; set; }
}

public sealed class DireccionUsuarioPgRegistro
{
    public long IdDireccion { get; set; }
    public long IdUsuario { get; set; }
    public string? Alias { get; set; }
    public string DireccionTexto { get; set; } = string.Empty;
    public string Ciudad { get; set; } = string.Empty;
    public string? Departamento { get; set; }
    public decimal? Latitud { get; set; }
    public decimal? Longitud { get; set; }
    public bool EsPrincipal { get; set; }
}

public sealed class TiendaPgRegistro
{
    public long IdTienda { get; set; }
    public long IdUsuario { get; set; }
    public string NombreTienda { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string? TelefonoContacto { get; set; }
    public string DireccionTexto { get; set; } = string.Empty;
    public string Ciudad { get; set; } = string.Empty;
    public string? Departamento { get; set; }
    public decimal Latitud { get; set; }
    public decimal Longitud { get; set; }
    public string? QrPagoUrl { get; set; }
    public string Estado { get; set; } = string.Empty;
}

public sealed class CategoriaPgRegistro
{
    public long IdCategoria { get; set; }
    public string NombreCategoria { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string Estado { get; set; } = string.Empty;
}

public sealed class ProductoPgRegistro
{
    public long IdProducto { get; set; }
    public long IdTienda { get; set; }
    public long IdCategoria { get; set; }
    public string NombreProducto { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public decimal Precio { get; set; }
    public int Stock { get; set; }
    public string? UnidadMedida { get; set; }
    public bool EsArtesanal { get; set; }
    public string Estado { get; set; } = string.Empty;
}

public sealed class ProductoImagenPgRegistro
{
    public long IdImagen { get; set; }
    public long IdProducto { get; set; }
    public string UrlImagen { get; set; } = string.Empty;
    public bool EsPrincipal { get; set; }
}

public sealed class CarritoPgRegistro
{
    public long IdCarrito { get; set; }
    public long IdUsuario { get; set; }
    public string Estado { get; set; } = "ACTIVO";
    public DateTime FechaCreacion { get; set; }
}

public sealed class CarritoDetallePgRegistro
{
    public long IdCarritoDetalle { get; set; }
    public long IdCarrito { get; set; }
    public long IdProducto { get; set; }
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
}

public sealed class PedidoPgRegistro
{
    public long IdPedido { get; set; }
    public long IdUsuario { get; set; }
    public decimal Subtotal { get; set; }
    public decimal CostoEnvio { get; set; }
    public decimal Total { get; set; }
    public string EstadoPedido { get; set; } = string.Empty;
    public DateTime FechaPedido { get; set; }
}

public sealed class PedidoTiendaPgRegistro
{
    public long IdPedidoTienda { get; set; }
    public long IdPedido { get; set; }
    public long IdTienda { get; set; }
    public decimal SubtotalTienda { get; set; }
    public string EstadoTienda { get; set; } = string.Empty;
}

public sealed class PedidoDetallePgRegistro
{
    public long IdPedidoDetalle { get; set; }
    public long IdPedidoTienda { get; set; }
    public long IdProducto { get; set; }
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
}

public sealed class MetodoPagoPgRegistro
{
    public long IdMetodoPago { get; set; }
    public string NombreMetodo { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string Estado { get; set; } = string.Empty;
}

public sealed class PagoPgRegistro
{
    public long IdPago { get; set; }
    public long IdPedido { get; set; }
    public long? IdPedidoTienda { get; set; }
    public long IdMetodoPago { get; set; }
    public decimal Monto { get; set; }
    public string Moneda { get; set; } = string.Empty;
    public string? CodigoQr { get; set; }
    public string? ReferenciaPago { get; set; }
    public string EstadoPago { get; set; } = string.Empty;
    public DateTime FechaGenerado { get; set; }
    public DateTime? FechaConfirmado { get; set; }
    public string? Observacion { get; set; }
    public string? UrlComprobante { get; set; }
}

public sealed class EntregaPgRegistro
{
    public long IdEntrega { get; set; }
    public long IdPedidoTienda { get; set; }
    public string TipoEntrega { get; set; } = string.Empty;
    public string EstadoEntrega { get; set; } = string.Empty;
    public decimal? DistanciaKm { get; set; }
    public decimal CostoEntrega { get; set; }
}

public sealed class ResenaPgRegistro
{
    public long IdResena { get; set; }
    public long IdUsuario { get; set; }
    public long? IdProducto { get; set; }
    public long? IdTienda { get; set; }
    public int Calificacion { get; set; }
    public string? Comentario { get; set; }
    public DateTime FechaResena { get; set; }
}

public sealed class FavoritoPgRegistro
{
    public long IdFavorito { get; set; }
    public long IdUsuario { get; set; }
    public long IdProducto { get; set; }
}

public sealed class SesionUsuarioPgRegistro
{
    public long IdSesion { get; set; }
    public long IdUsuario { get; set; }
    public string TokenSesion { get; set; } = string.Empty;
    public string RolActivo { get; set; } = string.Empty;
    public DateTime FechaInicio { get; set; }
    public DateTime FechaExpiracion { get; set; }
    public string Estado { get; set; } = "ACTIVA";
}
