using Aplication.Contracts;
using Aplication.Services;
using Dominio.Entities;
using Infraestructura.Options;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
namespace Infraestructura.Repositories;
public sealed class EfPaymentTransactionRepository(
    MarketplacePgDbContext dbContext,
    IQrGenerationService qrGenerationService,
    IOptions<LocalQrPaymentOptions> paymentOptions) : IPaymentTransactionRepository
{
    public async Task SaveAsync(PaymentTransaction transaction, CancellationToken cancellationToken)
    {
        if (!PgIdCodec.TryGetProductId(transaction.ProductId, out var productId))
        {
            throw new InvalidOperationException("El producto no pertenece al catalogo PostgreSQL.");
        }
        var product = await dbContext.Productos
            .FirstOrDefaultAsync(item => item.IdProducto == productId, cancellationToken)
            ?? throw new KeyNotFoundException("No se encontro el producto seleccionado.");
        var customerId = await ResolveCustomerIdAsync(transaction, cancellationToken);
        var order = new PedidoPgRegistro
        {
            IdUsuario = customerId,
            Subtotal = transaction.ProductAmount,
            CostoEnvio = transaction.DeliveryAmount,
            Total = transaction.TotalAmount,
            EstadoPedido = "ESPERANDO_PAGO",
            FechaPedido = transaction.CreatedAt.UtcDateTime
        };
        dbContext.Pedidos.Add(order);
        await dbContext.SaveChangesAsync(cancellationToken);
        var storeOrder = new PedidoTiendaPgRegistro
        {
            IdPedido = order.IdPedido,
            IdTienda = product.IdTienda,
            SubtotalTienda = transaction.ProductAmount,
            EstadoTienda = "PENDIENTE"
        };
        dbContext.PedidoTiendas.Add(storeOrder);
        await dbContext.SaveChangesAsync(cancellationToken);
        dbContext.PedidoDetalles.Add(new PedidoDetallePgRegistro
        {
            IdPedidoTienda = storeOrder.IdPedidoTienda,
            IdProducto = product.IdProducto,
            Cantidad = 1,
            PrecioUnitario = transaction.ProductAmount,
            Subtotal = transaction.ProductAmount
        });
        dbContext.Entregas.Add(new EntregaPgRegistro
        {
            IdPedidoTienda = storeOrder.IdPedidoTienda,
            TipoEntrega = transaction.DeliveryAmount > 0 ? "DELIVERY" : "RECOJO_EN_TIENDA",
            EstadoEntrega = "PENDIENTE",
            DistanciaKm = null,
            CostoEntrega = transaction.DeliveryAmount
        });
        dbContext.Pagos.Add(new PagoPgRegistro
        {
            IdPedido = order.IdPedido,
            IdPedidoTienda = storeOrder.IdPedidoTienda,
            IdMetodoPago = await ResolvePaymentMethodIdAsync(cancellationToken),
            Monto = transaction.TotalAmount,
            Moneda = transaction.Currency,
            ReferenciaPago = transaction.PaymentReference,
            EstadoPago = ToPaymentStatus(transaction.Status),
            FechaGenerado = transaction.CreatedAt.UtcDateTime
        });
        product.Stock = Math.Max(0, product.Stock - 1);
        product.Estado = product.Stock > 0 ? "DISPONIBLE" : "AGOTADO";
        await dbContext.SaveChangesAsync(cancellationToken);
    }
    public async Task<PaymentTransaction?> GetByReferenceAsync(string paymentReference, CancellationToken cancellationToken)
    {
        var record = await (
            from payment in dbContext.Pagos.AsNoTracking()
            join order in dbContext.Pedidos.AsNoTracking()
                on payment.IdPedido equals order.IdPedido
            join user in dbContext.Usuarios.AsNoTracking()
                on order.IdUsuario equals user.IdUsuario
            join method in dbContext.MetodosPago.AsNoTracking()
                on payment.IdMetodoPago equals method.IdMetodoPago
            where payment.ReferenciaPago == paymentReference
            select new { Payment = payment, Order = order, User = user, Method = method })
            .FirstOrDefaultAsync(cancellationToken);
        if (record is null)
        {
            return null;
        }
        var storeOrdersQuery = dbContext.PedidoTiendas.AsNoTracking()
            .Where(item => item.IdPedido == record.Order.IdPedido);
        if (record.Payment.IdPedidoTienda is not null)
        {
            storeOrdersQuery = storeOrdersQuery.Where(item => item.IdPedidoTienda == record.Payment.IdPedidoTienda.Value);
        }

        var storeOrders = await storeOrdersQuery.ToArrayAsync(cancellationToken);
        var storeOrderIds = storeOrders.Select(item => item.IdPedidoTienda).ToArray();
        var detailRecords = await (
            from detail in dbContext.PedidoDetalles.AsNoTracking()
            join product in dbContext.Productos.AsNoTracking()
                on detail.IdProducto equals product.IdProducto
            join store in dbContext.Tiendas.AsNoTracking()
                on product.IdTienda equals store.IdTienda
            where storeOrderIds.Contains(detail.IdPedidoTienda)
            select new { Detail = detail, Product = product, Store = store })
            .ToArrayAsync(cancellationToken);
        var productAmount = detailRecords.Sum(item => item.Detail.Subtotal);
        var firstDetail = detailRecords.FirstOrDefault();
        var productName = detailRecords.Length switch
        {
            0 => "Pedido sin detalle",
            1 => firstDetail!.Product.NombreProducto,
            _ => $"{firstDetail!.Product.NombreProducto} + {detailRecords.Length - 1} productos"
        };
        var vendorName = detailRecords.Length == 0
            ? "Vendedor no registrado"
            : string.Join(", ", detailRecords.Select(item => item.Store.NombreTienda).Distinct());
        var productId = firstDetail is null
            ? Guid.Empty
            : PgIdCodec.ProductIdToGuid(firstDetail.Product.IdProducto);
        var deliveryAmount = await dbContext.Entregas.AsNoTracking()
            .Where(item => storeOrderIds.Contains(item.IdPedidoTienda))
            .SumAsync(item => item.CostoEntrega, cancellationToken);
        var receiptUrl = BuildReceiptUrl(record.Payment.ReferenciaPago ?? paymentReference);
        var qrUrl = !string.IsNullOrWhiteSpace(record.Payment.CodigoQr)
            ? record.Payment.CodigoQr
            : IsQrPayment(record.Method.NombreMetodo)
                ? qrGenerationService.GenerateQrDataUrl(
                    record.Payment.ReferenciaPago ?? paymentReference,
                    record.Payment.Monto,
                    record.Method.NombreMetodo)
                : string.Empty;
        return PaymentTransaction.FromPersistence(
            productId,
            productId,
            $"{record.User.Nombres} {record.User.Apellidos ?? string.Empty}".Trim(),
            record.User.Email,
            "Direccion registrada en el pedido",
            productName,
            vendorName,
            productAmount,
            deliveryAmount,
            record.Payment.Monto,
            record.Payment.Moneda,
            record.Payment.ReferenciaPago ?? paymentReference,
            record.Method.NombreMetodo,
            receiptUrl,
            qrUrl,
            record.Payment.EstadoPago,
            new DateTimeOffset(DateTime.SpecifyKind(record.Payment.FechaGenerado, DateTimeKind.Utc)),
            new DateTimeOffset(DateTime.SpecifyKind(record.Payment.FechaGenerado, DateTimeKind.Utc))
                .AddMinutes(paymentOptions.Value.ExpirationMinutes));
    }
    private async Task<long> ResolveCustomerIdAsync(PaymentTransaction transaction, CancellationToken cancellationToken)
    {
        var email = transaction.CustomerEmail.Trim().ToLowerInvariant();
        var user = await dbContext.Usuarios.FirstOrDefaultAsync(
            item => item.Email.ToLower() == email,
            cancellationToken);
        if (user is null)
        {
            user = new UsuarioPgRegistro
            {
                Nombres = transaction.CustomerName,
                Apellidos = null,
                Email = email,
                Telefono = null,
                PasswordHash = string.Empty,
                Estado = "ACTIVO",
                FechaRegistro = DateTime.UtcNow
            };
            dbContext.Usuarios.Add(user);
            await dbContext.SaveChangesAsync(cancellationToken);
            var customerRole = await dbContext.Roles.FirstOrDefaultAsync(
                item => item.NombreRol == "CLIENTE",
                cancellationToken);
            if (customerRole is not null)
            {
                dbContext.UsuarioRoles.Add(new UsuarioRolPgRegistro
                {
                    IdUsuario = user.IdUsuario,
                    IdRol = customerRole.IdRol
                });
                await dbContext.SaveChangesAsync(cancellationToken);
            }
        }
        return user.IdUsuario;
    }
    private async Task<long> ResolvePaymentMethodIdAsync(CancellationToken cancellationToken)
    {
        var method = await dbContext.MetodosPago.FirstOrDefaultAsync(
            item => item.NombreMetodo == "QR LOCAL" && item.Estado == "ACTIVO",
            cancellationToken);
        if (method is not null)
        {
            return method.IdMetodoPago;
        }
        method = new MetodoPagoPgRegistro
        {
            NombreMetodo = "QR LOCAL",
            Descripcion = "Pago local mediante codigo QR.",
            Estado = "ACTIVO"
        };
        dbContext.MetodosPago.Add(method);
        await dbContext.SaveChangesAsync(cancellationToken);
        return method.IdMetodoPago;
    }
    private string BuildReceiptUrl(string reference)
    {
        return $"{paymentOptions.Value.ReceiptBaseUrl}?referencia={Uri.EscapeDataString(reference)}";
    }
    private static string ToPaymentStatus(string status)
    {
        return status.ToUpperInvariant() switch
        {
            "COMPLETADO" or "APROBADO" => "APROBADO",
            "FALLIDO" or "RECHAZADO" => "RECHAZADO",
            _ => "PENDIENTE"
        };
    }
    private static bool IsQrPayment(string paymentMethod)
    {
        return paymentMethod.Contains("QR", StringComparison.OrdinalIgnoreCase);
    }
    private sealed record PaymentProjection(
        PagoPgRegistro Payment,
        PedidoPgRegistro Order,
        UsuarioPgRegistro User,
        MetodoPagoPgRegistro Method,
        PedidoDetallePgRegistro Detail,
        ProductoPgRegistro Product,
        TiendaPgRegistro Store);
}
