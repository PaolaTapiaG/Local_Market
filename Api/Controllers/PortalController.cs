using Api.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/portal")]
public sealed partial class PortalController(
    MarketplacePgDbContext dbContext) : ControllerBase
{
    [HttpGet("resumen")]
    public async Task<ActionResult<PortalResumenResponse>> ObtenerResumen(CancellationToken cancellationToken)
    {
        return Ok(new PortalResumenResponse(
            await dbContext.Roles.AsNoTracking().OrderBy(item => item.IdRol).ToArrayAsync(cancellationToken),
            await dbContext.Usuarios.AsNoTracking().OrderBy(item => item.IdUsuario).ToArrayAsync(cancellationToken),
            await dbContext.UsuarioRoles.AsNoTracking().ToArrayAsync(cancellationToken),
            await dbContext.DireccionesUsuario.AsNoTracking().OrderBy(item => item.IdDireccion).ToArrayAsync(cancellationToken),
            await dbContext.Tiendas.AsNoTracking().OrderBy(item => item.IdTienda).ToArrayAsync(cancellationToken),
            await dbContext.Categorias.AsNoTracking().OrderBy(item => item.IdCategoria).ToArrayAsync(cancellationToken),
            await dbContext.Productos.AsNoTracking().OrderBy(item => item.IdProducto).ToArrayAsync(cancellationToken),
            await dbContext.ProductoImagenes.AsNoTracking().OrderBy(item => item.IdImagen).ToArrayAsync(cancellationToken),
            await dbContext.Carritos.AsNoTracking().OrderByDescending(item => item.FechaCreacion).ToArrayAsync(cancellationToken),
            await dbContext.CarritoDetalles.AsNoTracking().OrderBy(item => item.IdCarritoDetalle).ToArrayAsync(cancellationToken),
            await dbContext.Pedidos.AsNoTracking().OrderByDescending(item => item.FechaPedido).ToArrayAsync(cancellationToken),
            await dbContext.PedidoTiendas.AsNoTracking().OrderBy(item => item.IdPedidoTienda).ToArrayAsync(cancellationToken),
            await dbContext.PedidoDetalles.AsNoTracking().OrderBy(item => item.IdPedidoDetalle).ToArrayAsync(cancellationToken),
            await dbContext.MetodosPago.AsNoTracking().OrderBy(item => item.IdMetodoPago).ToArrayAsync(cancellationToken),
            await dbContext.Pagos.AsNoTracking().OrderByDescending(item => item.FechaGenerado).ToArrayAsync(cancellationToken),
            await dbContext.Entregas.AsNoTracking().OrderBy(item => item.IdEntrega).ToArrayAsync(cancellationToken),
            await dbContext.Resenas.AsNoTracking().OrderByDescending(item => item.IdResena).ToArrayAsync(cancellationToken),
            await dbContext.Favoritos.AsNoTracking().OrderByDescending(item => item.IdFavorito).ToArrayAsync(cancellationToken)));
    }

    private static string BuildSellerProfileDescription(ISellerProfileRequest request)
    {
        var parts = new[]
            {
                request.DescripcionTienda,
                request.HorariosEntrega is null ? null : $"Horarios: {request.HorariosEntrega}",
                request.TiposPagoAceptados is null ? null : $"Pagos aceptados: {request.TiposPagoAceptados}",
                request.EntregaDomicilio ? "Entrega a domicilio" : null,
                request.RecojoEnTienda ? "Recojo coordinado con el vendedor" : null
            }
            .Where(part => !string.IsNullOrWhiteSpace(part));

        return string.Join(" | ", parts);
    }
}
