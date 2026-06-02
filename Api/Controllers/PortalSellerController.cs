using Api.Mappers;
using Api.Services;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

public sealed partial class PortalController
{
    [HttpPost("vendedor/productos")]
    public async Task<ActionResult<CrearProductoVendedorResponse>> CrearProductoVendedor(
        [FromBody] CrearProductoVendedorRequest request,
        [FromServices] IProductPublicationService publicationService,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await publicationService.PublishAsync(
                ProductPublicationRequestMapper.FromSellerRequest(request),
                cancellationToken);

            return Created(
                "/api/portal/resumen",
                new CrearProductoVendedorResponse(result.ProductId, result.StoreId, result.CategoryId, result.ImageUrl));
        }
        catch (ProductPublicationValidationException exception)
        {
            return BadRequest(string.Join(" ", exception.Errors));
        }
    }

    [HttpPut("vendedor/productos/{idProducto:long}")]
    public async Task<ActionResult<EditarProductoVendedorResponse>> EditarProductoVendedor(
        long idProducto,
        [FromBody] EditarProductoVendedorRequest request,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0)
            return BadRequest(new { error = "El vendedor es obligatorio." });

        var producto = await dbContext.Productos.FirstOrDefaultAsync(
            p => p.IdProducto == idProducto, cancellationToken);
        if (producto is null)
            return NotFound(new { error = "Producto no encontrado." });

        // Verify vendor ownership
        var tienda = await dbContext.Tiendas.FirstOrDefaultAsync(
            t => t.IdTienda == producto.IdTienda && t.IdUsuario == request.IdUsuario,
            cancellationToken);
        if (tienda is null)
            return Unauthorized(new { error = "No tiene permiso para editar este producto." });

        // Update fields
        if (!string.IsNullOrWhiteSpace(request.NombreProducto))
            producto.NombreProducto = request.NombreProducto;
        if (!string.IsNullOrWhiteSpace(request.Descripcion))
            producto.Descripcion = request.Descripcion;
        if (request.Precio.HasValue && request.Precio > 0)
            producto.Precio = request.Precio.Value;
        if (request.Stock.HasValue && request.Stock >= 0)
        {
            producto.Stock = request.Stock.Value;
            producto.Estado = producto.Stock > 0
                ? ProductStatuses.Available
                : ProductStatuses.OutOfStock;
        }
        if (!string.IsNullOrWhiteSpace(request.UnidadMedida))
            producto.UnidadMedida = request.UnidadMedida;

        await dbContext.SaveChangesAsync(cancellationToken);

        // Get current image URL
        var imagenPrincipal = await dbContext.ProductoImagenes
            .AsNoTracking()
            .FirstOrDefaultAsync(pi => pi.IdProducto == idProducto && pi.EsPrincipal,
                cancellationToken);

        return Ok(new EditarProductoVendedorResponse(
            producto.IdProducto,
            producto.NombreProducto,
            producto.Precio,
            producto.Stock,
            imagenPrincipal?.UrlImagen,
            producto.Estado,
            "Producto actualizado exitosamente."));
    }

    [HttpPut("vendedor/perfil")]
    public async Task<ActionResult<TiendaPgRegistro>> GuardarPerfilVendedor(
        [FromBody] GuardarPerfilVendedorRequest request,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0)
        {
            return BadRequest("El vendedor es obligatorio.");
        }

        var store = await FindOrCreateStoreAsync(request, cancellationToken);
        store.NombreTienda = request.VendedorConTienda
            ? StringUtilities.EmptyToDefault(request.NombreTienda, DefaultTextValues.DefaultStoreName)
            : DefaultTextValues.IndependentSeller;
        store.Descripcion = BuildSellerProfileDescription(request);
        store.TelefonoContacto = StringUtilities.EmptyToNull(request.TelefonoContacto);
        store.DireccionTexto = StringUtilities.EmptyToDefault(request.DireccionTexto, DefaultTextValues.UnregisteredZone);
        store.Ciudad = StringUtilities.EmptyToDefault(request.Ciudad, DefaultTextValues.DefaultCity);
        store.Departamento = StringUtilities.EmptyToDefault(request.Departamento, DefaultTextValues.DefaultDepartment);
        store.Latitud = request.Latitud ?? DefaultCoordinates.TarijaLatitude;
        store.Longitud = request.Longitud ?? DefaultCoordinates.TarijaLongitude;
        store.QrPagoUrl = StringUtilities.EmptyToNull(request.QrPagoUrl) ?? store.QrPagoUrl;
        store.Estado = EntityStatuses.Active;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(store);
    }

    [HttpPut("vendedor/qr-pago")]
    public async Task<ActionResult<TiendaPgRegistro>> GuardarQrPagoVendedor(
        [FromBody] GuardarQrPagoVendedorRequest request,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0)
        {
            return BadRequest("El vendedor es obligatorio.");
        }

        var store = await FindSellerStoreAsync(request.IdUsuario, request.IdTienda, cancellationToken)
            ?? CreateDefaultSellerStore(request.IdUsuario);

        store.QrPagoUrl = StringUtilities.EmptyToNull(request.QrPagoUrl);
        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(store);
    }

    [HttpPut("vendedor/pagos/{idPago:long}/confirmar")]
    public async Task<ActionResult<ConfirmarPagoVendedorResponse>> ConfirmarPagoVendedor(
        long idPago,
        [FromBody] ConfirmarPagoVendedorRequest request,
        [FromServices] IPaymentReferenceBuilder paymentReferenceBuilder,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0)
        {
            return BadRequest("El vendedor es obligatorio.");
        }

        var payment = await dbContext.Pagos.FirstOrDefaultAsync(item => item.IdPago == idPago, cancellationToken);
        if (payment is null)
        {
            return NotFound("No se encontro el pago.");
        }

        var method = await dbContext.MetodosPago.FirstOrDefaultAsync(
            item => item.IdMetodoPago == payment.IdMetodoPago,
            cancellationToken);
        if (method is null || !paymentReferenceBuilder.IsQrPayment(method.NombreMetodo))
        {
            return BadRequest("Solo los pagos por QR local se confirman desde el panel del vendedor.");
        }

        var order = await dbContext.Pedidos.FirstOrDefaultAsync(item => item.IdPedido == payment.IdPedido, cancellationToken);
        if (order is null)
        {
            return BadRequest("El pago no tiene un pedido asociado.");
        }

        var storeOrders = await GetSellerStoreOrdersAsync(
            request.IdUsuario,
            order.IdPedido,
            payment.IdPedidoTienda,
            cancellationToken);
        if (storeOrders.Length == 0)
        {
            return BadRequest("El pedido no pertenece al vendedor actual.");
        }

        payment.EstadoPago = PaymentStatuses.Approved;
        payment.FechaConfirmado = DateTime.UtcNow;
        payment.Observacion = StringUtilities.EmptyToDefault(
            request.Observacion,
            $"Pago QR local confirmado por vendedor #{request.IdUsuario}.");
        await UpdateOrderPaymentStatusAsync(order, payment.IdPago, cancellationToken);

        foreach (var storeOrder in storeOrders.Where(item => item.EstadoTienda == StoreOrderStatuses.Pending))
        {
            storeOrder.EstadoTienda = StoreOrderStatuses.Accepted;
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new ConfirmarPagoVendedorResponse(
            payment.IdPago,
            order.IdPedido,
            payment.EstadoPago,
            order.EstadoPedido,
            payment.FechaConfirmado,
            "Pago QR confirmado. El comprador ya vera el pedido como pagado."));
    }

    private async Task<TiendaPgRegistro?> FindSellerStoreAsync(
        long sellerId,
        long? storeId,
        CancellationToken cancellationToken)
    {
        if (storeId is not null)
        {
            return await dbContext.Tiendas.FirstOrDefaultAsync(
                item => item.IdTienda == storeId.Value && item.IdUsuario == sellerId,
                cancellationToken);
        }

        return await dbContext.Tiendas.FirstOrDefaultAsync(item => item.IdUsuario == sellerId, cancellationToken);
    }

    private async Task<TiendaPgRegistro> FindOrCreateStoreAsync(
        GuardarPerfilVendedorRequest request,
        CancellationToken cancellationToken)
    {
        var store = request.IdTienda is null
            ? null
            : await dbContext.Tiendas.FirstOrDefaultAsync(
                item => item.IdTienda == request.IdTienda.Value && item.IdUsuario == request.IdUsuario,
                cancellationToken);

        store ??= await dbContext.Tiendas.FirstOrDefaultAsync(item => item.IdUsuario == request.IdUsuario, cancellationToken);
        if (store is not null)
        {
            return store;
        }

        store = new TiendaPgRegistro { IdUsuario = request.IdUsuario, Estado = EntityStatuses.Active };
        dbContext.Tiendas.Add(store);
        return store;
    }

    private TiendaPgRegistro CreateDefaultSellerStore(long sellerId)
    {
        var store = new TiendaPgRegistro
        {
            IdUsuario = sellerId,
            NombreTienda = DefaultTextValues.DefaultStoreName,
            Descripcion = "Tienda creada para configurar pagos QR.",
            DireccionTexto = DefaultTextValues.UnregisteredZone,
            Ciudad = DefaultTextValues.DefaultCity,
            Departamento = DefaultTextValues.DefaultDepartment,
            Latitud = DefaultCoordinates.TarijaLatitude,
            Longitud = DefaultCoordinates.TarijaLongitude,
            Estado = EntityStatuses.Active
        };
        dbContext.Tiendas.Add(store);
        return store;
    }

    private async Task<PedidoTiendaPgRegistro[]> GetSellerStoreOrdersAsync(
        long sellerId,
        long orderId,
        long? storeOrderId,
        CancellationToken cancellationToken)
    {
        var sellerStoreIds = await dbContext.Tiendas
            .Where(item => item.IdUsuario == sellerId)
            .Select(item => item.IdTienda)
            .ToArrayAsync(cancellationToken);

        return await dbContext.PedidoTiendas
            .Where(item =>
                item.IdPedido == orderId &&
                sellerStoreIds.Contains(item.IdTienda) &&
                (storeOrderId == null || item.IdPedidoTienda == storeOrderId.Value))
            .ToArrayAsync(cancellationToken);
    }

    private async Task UpdateOrderPaymentStatusAsync(
        PedidoPgRegistro order,
        long approvedPaymentId,
        CancellationToken cancellationToken)
    {
        var payments = await dbContext.Pagos
            .AsNoTracking()
            .Where(item => item.IdPedido == order.IdPedido)
            .Select(item => new { item.IdPago, item.EstadoPago })
            .ToArrayAsync(cancellationToken);

        var approved = payments.Count(item =>
            item.IdPago == approvedPaymentId || item.EstadoPago == PaymentStatuses.Approved);
        order.EstadoPedido = approved == payments.Length
            ? OrderStatuses.Paid
            : OrderStatuses.PartialPayment;
    }
}
