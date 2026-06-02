// BAD SMELL: God Controller / clase inflada.
// Un solo controlador concentra resumen, comprador, vendedor, checkout,
// favoritos, resenas, entregas y pagos.

using Microsoft.AspNetCore.Mvc;

namespace EvidenciasBadSmells.Antes;

[ApiController]
[Route("api/portal")]
public sealed class PortalController : ControllerBase
{
    [HttpGet("resumen")]
    public IActionResult ObtenerResumen()
    {
        // Catalogo, tiendas, productos destacados, metricas y filtros.
        return Ok(new { totalProductos = 120, totalTiendas = 18 });
    }

    [HttpGet("comprador/perfil")]
    public IActionResult ObtenerPerfilComprador(int idUsuario)
    {
        // Usuario, direcciones, favoritos, pedidos y resenas.
        return Ok();
    }

    [HttpPost("comprador/favoritos")]
    public IActionResult AgregarFavorito(int idUsuario, int idProducto)
    {
        // Validacion + persistencia + respuesta.
        return Ok();
    }

    [HttpPost("vendedor/productos")]
    public IActionResult PublicarProducto(object request)
    {
        // Producto, categoria, stock, imagenes y ubicacion.
        return Ok();
    }

    [HttpPost("checkout")]
    public IActionResult CrearPedido(object request)
    {
        // Carrito, comprador, tienda, entrega, pago y pedido.
        return Ok();
    }

    [HttpPost("pagos/confirmar")]
    public IActionResult ConfirmarPagoQr(int idPago)
    {
        // Pago, pedido, vendedor, comprobante y estado.
        return Ok();
    }
}
