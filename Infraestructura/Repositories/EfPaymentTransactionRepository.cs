using Aplication.Contracts;
using Dominio.Entities;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Repositories;

public sealed class EfPaymentTransactionRepository(MarketplaceDbContext dbContext) : IPaymentTransactionRepository
{
    public async Task SaveAsync(PaymentTransaction transaction, CancellationToken cancellationToken)
    {
        var clienteId = await ResolveCustomerIdAsync(cancellationToken);
        var order = new OrdenRegistro
        {
            Id = transaction.Id,
            ClienteId = clienteId,
            DireccionEntrega = transaction.CustomerAddress,
            LatitudEntrega = 0,
            LongitudEntrega = 0,
            MontoTotal = transaction.TotalAmount,
            Estado = transaction.Status,
            CreadoEn = transaction.CreatedAt
        };

        dbContext.Ordenes.Add(order);
        dbContext.DetalleOrden.Add(new DetalleOrdenRegistro
        {
            Id = Guid.NewGuid(),
            OrdenId = order.Id,
            ProductoId = transaction.ProductId,
            Cantidad = 1,
            PrecioUnitario = transaction.ProductAmount,
            Subtotal = transaction.ProductAmount
        });
        dbContext.Pagos.Add(new PagoRegistro
        {
            Id = Guid.NewGuid(),
            OrdenId = order.Id,
            MetodoPago = transaction.ProviderName,
            Referencia = transaction.PaymentReference,
            Monto = transaction.TotalAmount,
            Estado = transaction.Status,
            QrImagenBase64 = StripDataUrlPrefix(transaction.QrUrl),
            CreadoEn = transaction.CreatedAt,
            ExpiraEn = transaction.ExpiresAt,
            ComprobanteUrl = transaction.PaymentUrl
        });

        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<PaymentTransaction?> GetByReferenceAsync(string paymentReference, CancellationToken cancellationToken)
    {
        var record = await dbContext.Pagos
            .AsNoTracking()
            .Include(payment => payment.Orden)
            .ThenInclude(order => order!.Cliente)
            .Include(payment => payment.Orden)
            .ThenInclude(order => order!.Detalles)
            .ThenInclude(detail => detail.Producto)
            .ThenInclude(product => product!.Artesano)
            .FirstOrDefaultAsync(payment => payment.Referencia == paymentReference, cancellationToken);

        var order = record?.Orden;
        var detail = order?.Detalles.FirstOrDefault();
        var product = detail?.Producto;

        return record is null || order is null || detail is null || product is null
            ? null
            : new PaymentTransaction
            {
                Id = order.Id,
                ProductId = product.Id,
                CustomerName = order.Cliente?.NombreCompleto ?? "Cliente demo",
                CustomerEmail = order.Cliente?.Email ?? "cliente.demo@marketplace.local",
                CustomerAddress = order.DireccionEntrega,
                ProductName = product.Nombre,
                VendorName = product.Artesano?.NombreNegocio ?? "Artesano local",
                ProductAmount = detail.PrecioUnitario,
                DeliveryAmount = Math.Max(0, record.Monto - detail.Subtotal),
                TotalAmount = record.Monto,
                Currency = "BOB",
                PaymentReference = record.Referencia,
                ProviderName = record.MetodoPago,
                PaymentUrl = record.ComprobanteUrl,
                QrUrl = BuildQrDataUrl(record.QrImagenBase64),
                Status = record.Estado,
                CreatedAt = record.CreadoEn,
                ExpiresAt = record.ExpiraEn
            };
    }

    private async Task<Guid> ResolveCustomerIdAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Usuarios
            .Where(usuario => usuario.Rol == "Cliente")
            .Select(usuario => usuario.Id)
            .FirstAsync(cancellationToken);
    }

    private static string StripDataUrlPrefix(string qrUrl)
    {
        const string prefix = "data:image/png;base64,";
        return qrUrl.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)
            ? qrUrl[prefix.Length..]
            : qrUrl;
    }

    private static string BuildQrDataUrl(string qrImageBase64)
    {
        return qrImageBase64.StartsWith("data:image", StringComparison.OrdinalIgnoreCase)
            ? qrImageBase64
            : $"data:image/png;base64,{qrImageBase64}";
    }
}
