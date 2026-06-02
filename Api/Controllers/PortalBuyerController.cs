using Api.Services;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

public sealed partial class PortalController
{
    [HttpPut("usuarios/{idUsuario:long}/perfil")]
    public async Task<ActionResult<UsuarioPgRegistro>> GuardarPerfilUsuario(
        long idUsuario,
        [FromBody] GuardarPerfilUsuarioRequest request,
        CancellationToken cancellationToken)
    {
        if (idUsuario != request.IdUsuario)
        {
            return BadRequest("El usuario de la ruta no coincide con el perfil enviado.");
        }

        var user = await dbContext.Usuarios.FirstOrDefaultAsync(item => item.IdUsuario == idUsuario, cancellationToken);
        if (user is null)
        {
            return NotFound("No se encontro el usuario.");
        }

        if (string.IsNullOrWhiteSpace(request.Nombres) || string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest("El nombre y el correo son obligatorios.");
        }

        var email = request.Email.Trim().ToLowerInvariant();
        var emailAlreadyUsed = await dbContext.Usuarios.AnyAsync(
            item => item.IdUsuario != idUsuario && item.Email.ToLower() == email,
            cancellationToken);
        if (emailAlreadyUsed)
        {
            return BadRequest("Ya existe otro usuario con ese correo.");
        }

        user.Nombres = request.Nombres.Trim();
        user.Apellidos = StringUtilities.EmptyToNull(request.Apellidos);
        user.Email = email;
        user.Telefono = StringUtilities.EmptyToNull(request.Telefono);
        user.FotoPerfilUrl = StringUtilities.EmptyToNull(request.FotoPerfilUrl);

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(user);
    }

    [HttpPost("comprador/pedidos")]
    public async Task<ActionResult<CrearPedidoCompradorResponse>> CrearPedidoComprador(
        [FromBody] CrearPedidoCompradorRequest request,
        [FromServices] PortalCheckoutService checkoutService,
        CancellationToken cancellationToken)
    {
        try
        {
            var cart = await checkoutService.CreateFromCartAsync(
                new CrearPedidoCarritoCompradorRequest(
                    request.IdUsuario,
                    request.TipoEntrega,
                    request.DistanciaKm,
                    request.IdMetodoPago,
                    new[] { new CarritoProductoRequest(request.IdProducto, request.Cantidad) }),
                cancellationToken);

            return Ok(ToSingleOrderResponse(cart));
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(exception.Message);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(exception.Message);
        }
    }

    [HttpPost("comprador/carrito/checkout")]
    public async Task<ActionResult<CrearPedidoCarritoCompradorResponse>> CrearPedidoCarritoComprador(
        [FromBody] CrearPedidoCarritoCompradorRequest request,
        [FromServices] PortalCheckoutService checkoutService,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await checkoutService.CreateFromCartAsync(request, cancellationToken));
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(exception.Message);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(exception.Message);
        }
    }

    [HttpPut("comprador/pedidos/{idPedidoTienda:long}/confirmar-entrega")]
    public async Task<ActionResult<ConfirmarEntregaResponse>> ConfirmarEntregaComprador(
        long idPedidoTienda,
        [FromBody] ConfirmarEntregaRequest request,
        [FromServices] IPaymentReferenceBuilder paymentReferenceBuilder,
        CancellationToken cancellationToken)
    {
        var storeOrder = await dbContext.PedidoTiendas.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken);
        if (storeOrder is null)
        {
            return NotFound("No se encontro el pedido de tienda.");
        }

        var order = await dbContext.Pedidos.FirstOrDefaultAsync(
            item => item.IdPedido == storeOrder.IdPedido && item.IdUsuario == request.IdUsuario,
            cancellationToken);
        var delivery = await dbContext.Entregas.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken);
        if (order is null || delivery is null)
        {
            return BadRequest("El pedido no pertenece al comprador o no tiene entrega.");
        }

        delivery.EstadoEntrega = delivery.TipoEntrega == DeliveryTypes.StorePickup
            ? DeliveryStatuses.PickedUp
            : DeliveryStatuses.Delivered;
        storeOrder.EstadoTienda = StoreOrderStatuses.Delivered;
        order.EstadoPedido = OrderStatuses.Delivered;

        var payment = await dbContext.Pagos.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken)
            ?? await dbContext.Pagos.FirstOrDefaultAsync(item => item.IdPedido == order.IdPedido, cancellationToken);
        var method = payment is null
            ? null
            : await dbContext.MetodosPago.FirstOrDefaultAsync(item => item.IdMetodoPago == payment.IdMetodoPago, cancellationToken);
        if (payment is not null && method is not null && paymentReferenceBuilder.IsCashPayment(method.NombreMetodo))
        {
            payment.EstadoPago = PaymentStatuses.Approved;
            payment.FechaConfirmado = DateTime.UtcNow;
            payment.Observacion = "Pago en efectivo confirmado por el comprador al recibir o recoger el pedido.";
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new ConfirmarEntregaResponse(
            order.IdPedido,
            storeOrder.IdPedidoTienda,
            delivery.EstadoEntrega,
            payment?.EstadoPago ?? "SIN_PAGO",
            delivery.TipoEntrega == DeliveryTypes.StorePickup ? Messages.ProductPickedUp : Messages.ProductDelivered));
    }

    private static CrearPedidoCompradorResponse ToSingleOrderResponse(CrearPedidoCarritoCompradorResponse cart)
    {
        return new CrearPedidoCompradorResponse(
            cart.IdPedido,
            cart.PedidosTienda.FirstOrDefault()?.IdPedidoTienda ?? 0,
            cart.Subtotal,
            cart.CostoEnvio,
            cart.Total,
            cart.MetodoPago,
            cart.ReferenciaPago,
            cart.QrDataUrl,
            cart.ComprobanteUrl,
            cart.Mensaje);
    }
}
