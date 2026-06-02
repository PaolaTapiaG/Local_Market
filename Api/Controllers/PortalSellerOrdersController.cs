using Api.Services;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

public sealed partial class PortalController
{
    [HttpPut("vendedor/pedidos/{idPedidoTienda:long}/estado")]
    public async Task<ActionResult<ActualizarEstadoPedidoVendedorResponse>> ActualizarEstadoPedidoVendedor(
        long idPedidoTienda,
        [FromBody] ActualizarEstadoPedidoVendedorRequest request,
        [FromServices] ISellerOrderStatusWorkflow workflow,
        [FromServices] IPaymentReferenceBuilder paymentReferenceBuilder,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0 || string.IsNullOrWhiteSpace(request.EstadoTienda))
        {
            return BadRequest("El vendedor y el estado del pedido son obligatorios.");
        }

        var storeOrder = await dbContext.PedidoTiendas.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken);
        if (storeOrder is null)
        {
            return NotFound("No se encontro el pedido de tienda.");
        }

        var store = await dbContext.Tiendas.FirstOrDefaultAsync(
            item => item.IdTienda == storeOrder.IdTienda && item.IdUsuario == request.IdUsuario,
            cancellationToken);
        if (store is null)
        {
            return BadRequest("El pedido no pertenece al vendedor actual.");
        }

        var order = await dbContext.Pedidos.FirstOrDefaultAsync(item => item.IdPedido == storeOrder.IdPedido, cancellationToken);
        var delivery = await dbContext.Entregas.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken);
        if (order is null || delivery is null)
        {
            return BadRequest("El pedido no tiene cabecera o entrega asociada.");
        }

        SellerOrderStatusTransition transition;
        try
        {
            transition = workflow.Normalize(request.EstadoTienda, delivery.TipoEntrega);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(exception.Message);
        }

        var payment = await dbContext.Pagos.FirstOrDefaultAsync(
            item => item.IdPedidoTienda == idPedidoTienda,
            cancellationToken)
            ?? await dbContext.Pagos.FirstOrDefaultAsync(item => item.IdPedido == order.IdPedido, cancellationToken);
        var method = payment is null
            ? null
            : await dbContext.MetodosPago.FirstOrDefaultAsync(item => item.IdMetodoPago == payment.IdMetodoPago, cancellationToken);
        if (RequiresConfirmedQr(transition.StoreStatus, payment?.EstadoPago, method?.NombreMetodo, paymentReferenceBuilder))
        {
            return BadRequest("Confirma el pago QR antes de preparar o enviar el pedido.");
        }

        delivery.EstadoEntrega = transition.DeliveryStatus;
        storeOrder.EstadoTienda = transition.StoreStatus;

        if (payment is not null && IsCashDelivered(method?.NombreMetodo, transition.StoreStatus, paymentReferenceBuilder))
        {
            payment.EstadoPago = PaymentStatuses.Approved;
            payment.FechaConfirmado = DateTime.UtcNow;
            payment.Observacion = "Pago en efectivo confirmado al entregar o recoger el pedido.";
        }
        order.EstadoPedido = await ResolveOrderStatusAsync(
            order.IdPedido,
            transition.OrderStatus,
            payment?.IdPago,
            payment?.EstadoPago,
            cancellationToken);

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new ActualizarEstadoPedidoVendedorResponse(
            order.IdPedido,
            storeOrder.IdPedidoTienda,
            order.EstadoPedido,
            storeOrder.EstadoTienda,
            delivery.EstadoEntrega,
            "Estado del pedido actualizado para vendedor y comprador."));
    }

    private async Task<string> ResolveOrderStatusAsync(
        long orderId,
        string nextStatus,
        long? currentPaymentId,
        string? currentPaymentStatus,
        CancellationToken cancellationToken)
    {
        var payments = await dbContext.Pagos
            .AsNoTracking()
            .Where(item => item.IdPedido == orderId)
            .Select(item => new { item.IdPago, item.EstadoPago })
            .ToArrayAsync(cancellationToken);
        var approved = payments.Count(item =>
            item.EstadoPago == PaymentStatuses.Approved ||
            (item.IdPago == currentPaymentId && currentPaymentStatus == PaymentStatuses.Approved));
        if (payments.Length == 0 || approved == payments.Length)
        {
            return nextStatus;
        }

        return approved > 0
            ? OrderStatuses.PartialPayment
            : OrderStatuses.WaitingForPayment;
    }

    private static bool RequiresConfirmedQr(
        string storeStatus,
        string? paymentStatus,
        string? paymentMethod,
        IPaymentReferenceBuilder paymentReferenceBuilder)
    {
        var needsFulfillment = storeStatus is StoreOrderStatuses.InPreparation
            or StoreOrderStatuses.Ready
            or StoreOrderStatuses.InTransit
            or StoreOrderStatuses.Delivered;

        return needsFulfillment &&
            paymentMethod is not null &&
            paymentReferenceBuilder.IsQrPayment(paymentMethod) &&
            paymentStatus != PaymentStatuses.Approved;
    }

    private static bool IsCashDelivered(
        string? paymentMethod,
        string storeStatus,
        IPaymentReferenceBuilder paymentReferenceBuilder)
    {
        return paymentMethod is not null &&
            storeStatus == StoreOrderStatuses.Delivered &&
            paymentReferenceBuilder.IsCashPayment(paymentMethod);
    }
}
