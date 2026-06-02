using Api.Controllers;
using Aplication;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Services;

public sealed partial class PortalCheckoutService
{
    private async Task<CarritoPgRegistro> CreateCartAsync(
        long userId,
        IReadOnlyCollection<CarritoProductoRequest> cartItems,
        IReadOnlyDictionary<long, ProductoPgRegistro> productById,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var cart = new CarritoPgRegistro
        {
            IdUsuario = userId,
            Estado = CartStatuses.Closed,
            FechaCreacion = now
        };
        _dbContext.Carritos.Add(cart);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _dbContext.CarritoDetalles.AddRange(cartItems.Select(item =>
        {
            var product = productById[item.IdProducto];
            return new CarritoDetallePgRegistro
            {
                IdCarrito = cart.IdCarrito,
                IdProducto = product.IdProducto,
                Cantidad = item.Cantidad,
                PrecioUnitario = product.Precio,
                Subtotal = product.Precio * item.Cantidad
            };
        }));

        return cart;
    }

    private async Task<PedidoPgRegistro> CreateOrderAsync(
        long userId,
        decimal subtotal,
        decimal deliveryCost,
        bool isCashPayment,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var order = new PedidoPgRegistro
        {
            IdUsuario = userId,
            Subtotal = subtotal,
            CostoEnvio = deliveryCost,
            Total = subtotal + deliveryCost,
            EstadoPedido = isCashPayment ? OrderStatuses.Pending : OrderStatuses.WaitingForPayment,
            FechaPedido = now
        };
        _dbContext.Pedidos.Add(order);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return order;
    }

    private async Task<IReadOnlyCollection<PedidoTiendaCarritoResponse>> CreateStoreOrdersAsync(
        IReadOnlyCollection<CarritoProductoRequest> cartItems,
        IReadOnlyDictionary<long, ProductoPgRegistro> productById,
        long orderId,
        decimal subtotal,
        decimal deliveryCost,
        string deliveryType,
        decimal? distanceKm,
        CancellationToken cancellationToken)
    {
        var responses = new List<PedidoTiendaCarritoResponse>();
        foreach (var storeGroup in cartItems.GroupBy(item => productById[item.IdProducto].IdTienda))
        {
            var storeSubtotal = storeGroup.Sum(item => productById[item.IdProducto].Precio * item.Cantidad);
            var storeDelivery = _deliveryCostCalculator.CalculateProportionalDeliveryCost(storeSubtotal, subtotal, deliveryCost);
            var storeOrder = await CreateStoreOrderAsync(orderId, storeGroup.Key, storeSubtotal, cancellationToken);

            foreach (var item in storeGroup)
            {
                CreateOrderDetail(storeOrder.IdPedidoTienda, item, productById[item.IdProducto]);
            }

            _dbContext.Entregas.Add(new EntregaPgRegistro
            {
                IdPedidoTienda = storeOrder.IdPedidoTienda,
                TipoEntrega = deliveryType,
                EstadoEntrega = DeliveryStatuses.Pending,
                DistanciaKm = distanceKm,
                CostoEntrega = storeDelivery
            });

            responses.Add(new PedidoTiendaCarritoResponse(
                storeOrder.IdPedidoTienda,
                storeOrder.IdTienda,
                storeSubtotal,
                storeDelivery,
                storeSubtotal + storeDelivery));
        }

        return responses;
    }

    private async Task<PedidoTiendaPgRegistro> CreateStoreOrderAsync(
        long orderId,
        long storeId,
        decimal subtotal,
        CancellationToken cancellationToken)
    {
        var storeOrder = new PedidoTiendaPgRegistro
        {
            IdPedido = orderId,
            IdTienda = storeId,
            SubtotalTienda = subtotal,
            EstadoTienda = StoreOrderStatuses.Pending
        };
        _dbContext.PedidoTiendas.Add(storeOrder);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return storeOrder;
    }

    private void CreateOrderDetail(long storeOrderId, CarritoProductoRequest item, ProductoPgRegistro product)
    {
        _dbContext.PedidoDetalles.Add(new PedidoDetallePgRegistro
        {
            IdPedidoTienda = storeOrderId,
            IdProducto = product.IdProducto,
            Cantidad = item.Cantidad,
            PrecioUnitario = product.Precio,
            Subtotal = product.Precio * item.Cantidad
        });

        product.Stock -= item.Cantidad;
        product.Estado = product.Stock > 0 ? ProductStatuses.Available : ProductStatuses.OutOfStock;
    }

    private async Task<MetodoPagoPgRegistro> GetPaymentMethodAsync(long? paymentMethodId, CancellationToken cancellationToken)
    {
        if (paymentMethodId is not null)
        {
            var selected = await _dbContext.MetodosPago.FirstOrDefaultAsync(
                item => item.IdMetodoPago == paymentMethodId.Value && item.Estado == UserStatuses.Active,
                cancellationToken);
            if (selected is not null)
            {
                return selected;
            }
        }

        var method = await _dbContext.MetodosPago.FirstOrDefaultAsync(
            item => item.NombreMetodo == PaymentMethods.QrLocal && item.Estado == UserStatuses.Active,
            cancellationToken);
        if (method is not null)
        {
            return method;
        }

        method = new MetodoPagoPgRegistro
        {
            NombreMetodo = PaymentMethods.QrLocal,
            Descripcion = "Metodo de pago local mediante codigo QR.",
            Estado = UserStatuses.Active
        };
        _dbContext.MetodosPago.Add(method);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return method;
    }

    private static IReadOnlyCollection<PedidoCarritoDetalleResponse> BuildResponseDetails(
        IEnumerable<CarritoProductoRequest> cartItems,
        IReadOnlyDictionary<long, ProductoPgRegistro> productById)
    {
        return cartItems.Select(item =>
        {
            var product = productById[item.IdProducto];
            return new PedidoCarritoDetalleResponse(
                product.IdProducto,
                product.NombreProducto,
                item.Cantidad,
                product.Precio,
                product.Precio * item.Cantidad);
        }).ToArray();
    }
}
