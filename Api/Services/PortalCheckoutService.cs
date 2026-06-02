using Api.Controllers;
using Aplication;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Services;

public sealed partial class PortalCheckoutService
{
    private readonly MarketplacePgDbContext _dbContext;
    private readonly IQrGenerationService _qrGenerationService;
    private readonly IDeliveryCostCalculator _deliveryCostCalculator;
    private readonly IPaymentReferenceBuilder _paymentReferenceBuilder;
    private readonly IDeliveryTypeNormalizer _deliveryTypeNormalizer;
    private readonly IReceiptUrlBuilder _receiptUrlBuilder;

    public PortalCheckoutService(
        MarketplacePgDbContext dbContext,
        IQrGenerationService qrGenerationService,
        IDeliveryCostCalculator deliveryCostCalculator,
        IPaymentReferenceBuilder paymentReferenceBuilder,
        IDeliveryTypeNormalizer deliveryTypeNormalizer,
        IReceiptUrlBuilder receiptUrlBuilder)
    {
        _dbContext = dbContext;
        _qrGenerationService = qrGenerationService;
        _deliveryCostCalculator = deliveryCostCalculator;
        _paymentReferenceBuilder = paymentReferenceBuilder;
        _deliveryTypeNormalizer = deliveryTypeNormalizer;
        _receiptUrlBuilder = receiptUrlBuilder;
    }

    public async Task<CrearPedidoCarritoCompradorResponse> CreateFromCartAsync(
        CrearPedidoCarritoCompradorRequest request,
        CancellationToken cancellationToken)
    {
        var cartItems = NormalizeCartItems(request);
        await EnsureActiveBuyerAsync(request.IdUsuario, cancellationToken);
        var products = await GetProductsAsync(cartItems, cancellationToken);
        var stores = await GetStoresAsync(products, cancellationToken);
        var productById = products.ToDictionary(item => item.IdProducto);

        ValidateProducts(cartItems, products, stores, productById);

        var paymentMethod = await GetPaymentMethodAsync(request.IdMetodoPago, cancellationToken);
        var subtotal = cartItems.Sum(item => productById[item.IdProducto].Precio * item.Cantidad);
        var deliveryType = _deliveryTypeNormalizer.Normalize(request.TipoEntrega);
        var deliveryCost = _deliveryCostCalculator.CalculateDeliveryCost(deliveryType, request.DistanciaKm);
        var isCashPayment = _paymentReferenceBuilder.IsCashPayment(paymentMethod.NombreMetodo);
        var now = DateTime.UtcNow;

        var cart = await CreateCartAsync(request.IdUsuario, cartItems, productById, now, cancellationToken);
        var order = await CreateOrderAsync(request.IdUsuario, subtotal, deliveryCost, isCashPayment, now, cancellationToken);
        var storeOrders = await CreateStoreOrdersAsync(
            cartItems,
            productById,
            order.IdPedido,
            subtotal,
            deliveryCost,
            deliveryType,
            request.DistanciaKm,
            cancellationToken);

        var storePayments = await CreateStorePaymentsAsync(
            storeOrders,
            stores.ToDictionary(item => item.IdTienda),
            order.IdPedido,
            paymentMethod,
            isCashPayment,
            now,
            cancellationToken);
        var primaryPayment = storePayments.First();

        return new CrearPedidoCarritoCompradorResponse(
            cart.IdCarrito,
            order.IdPedido,
            storeOrders,
            storePayments,
            BuildResponseDetails(cartItems, productById),
            subtotal,
            deliveryCost,
            order.Total,
            paymentMethod.NombreMetodo,
            primaryPayment.ReferenciaPago,
            primaryPayment.QrDataUrl,
            primaryPayment.ComprobanteUrl,
            BuildCheckoutMessage(isCashPayment, storePayments.Count));
    }

    private static CarritoProductoRequest[] NormalizeCartItems(CrearPedidoCarritoCompradorRequest request)
    {
        if (request.IdUsuario <= 0)
        {
            throw new InvalidOperationException("El comprador es obligatorio.");
        }

        var items = request.Items
            .Where(item => item.IdProducto > 0 && item.Cantidad > 0)
            .GroupBy(item => item.IdProducto)
            .Select(group => new CarritoProductoRequest(group.Key, group.Sum(item => item.Cantidad)))
            .ToArray();

        return items.Length > 0 ? items : throw new InvalidOperationException("El carrito no tiene productos validos.");
    }

    private async Task<IReadOnlyCollection<PagoTiendaCarritoResponse>> CreateStorePaymentsAsync(
        IReadOnlyCollection<PedidoTiendaCarritoResponse> storeOrders,
        IReadOnlyDictionary<long, TiendaPgRegistro> storeById,
        long orderId,
        MetodoPagoPgRegistro paymentMethod,
        bool isCashPayment,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var records = new List<(PagoPgRegistro Payment, PedidoTiendaCarritoResponse StoreOrder)>();
        foreach (var storeOrder in storeOrders)
        {
            var reference = _paymentReferenceBuilder.BuildReference(paymentMethod.NombreMetodo, storeOrder.IdPedidoTienda);
            var qrDataUrl = BuildStoreQrDataUrl(storeById[storeOrder.IdTienda], reference, storeOrder.TotalTienda, paymentMethod.NombreMetodo);
            var payment = new PagoPgRegistro
            {
                IdPedido = orderId,
                IdPedidoTienda = storeOrder.IdPedidoTienda,
                IdMetodoPago = paymentMethod.IdMetodoPago,
                Monto = storeOrder.TotalTienda,
                Moneda = Currencies.BolivianBoliviano,
                CodigoQr = qrDataUrl,
                ReferenciaPago = reference,
                EstadoPago = PaymentStatuses.Pending,
                FechaGenerado = now,
                Observacion = isCashPayment ? Messages.CashPaymentPending : Messages.QrPaymentPending
            };
            _dbContext.Pagos.Add(payment);
            records.Add((payment, storeOrder));
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
        return records.Select(item => new PagoTiendaCarritoResponse(
            item.Payment.IdPago,
            item.StoreOrder.IdPedidoTienda,
            item.StoreOrder.IdTienda,
            item.Payment.Monto,
            item.Payment.EstadoPago,
            item.Payment.ReferenciaPago ?? string.Empty,
            item.Payment.CodigoQr,
            _receiptUrlBuilder.Build(item.Payment.ReferenciaPago ?? string.Empty))).ToArray();
    }

    private string? BuildStoreQrDataUrl(
        TiendaPgRegistro store,
        string reference,
        decimal total,
        string paymentMethod)
    {
        if (!_paymentReferenceBuilder.IsQrPayment(paymentMethod))
        {
            return null;
        }

        return string.IsNullOrWhiteSpace(store.QrPagoUrl)
            ? _qrGenerationService.GenerateQrDataUrl(reference, total, paymentMethod)
            : store.QrPagoUrl;
    }

    private static string BuildCheckoutMessage(bool isCashPayment, int paymentCount)
    {
        if (isCashPayment)
        {
            return Messages.OrderRegisteredCash;
        }

        return paymentCount > 1
            ? "Pedido registrado. Se genero un QR por vendedor para confirmar cada pago."
            : Messages.OrderRegisteredQr;
    }

    private async Task EnsureActiveBuyerAsync(long userId, CancellationToken cancellationToken)
    {
        var user = await _dbContext.Usuarios.FirstOrDefaultAsync(item => item.IdUsuario == userId, cancellationToken);
        if (user is null || !string.Equals(user.Estado, UserStatuses.Active, StringComparison.OrdinalIgnoreCase))
        {
            throw new KeyNotFoundException($"No se encontro un usuario comprador activo con id {userId}.");
        }

        var hasBuyerRole = await _dbContext.UsuarioRoles
            .Where(userRole => userRole.IdUsuario == userId)
            .Join(
                _dbContext.Roles,
                userRole => userRole.IdRol,
                role => role.IdRol,
                (_, role) => role.NombreRol)
            .AnyAsync(role => role == UserRoles.Customer, cancellationToken);
        if (!hasBuyerRole)
        {
            throw new InvalidOperationException($"El usuario {userId} no tiene rol comprador. Usa el id del comprador autenticado.");
        }
    }

    private async Task<ProductoPgRegistro[]> GetProductsAsync(
        IReadOnlyCollection<CarritoProductoRequest> cartItems,
        CancellationToken cancellationToken)
    {
        var productIds = cartItems.Select(item => item.IdProducto).ToArray();
        return await _dbContext.Productos.Where(item => productIds.Contains(item.IdProducto)).ToArrayAsync(cancellationToken);
    }

    private async Task<TiendaPgRegistro[]> GetStoresAsync(
        IReadOnlyCollection<ProductoPgRegistro> products,
        CancellationToken cancellationToken)
    {
        var storeIds = products.Select(product => product.IdTienda).Distinct().ToArray();
        return await _dbContext.Tiendas.Where(item => storeIds.Contains(item.IdTienda)).ToArrayAsync(cancellationToken);
    }

    private static void ValidateProducts(
        IReadOnlyCollection<CarritoProductoRequest> cartItems,
        IReadOnlyCollection<ProductoPgRegistro> products,
        IReadOnlyCollection<TiendaPgRegistro> stores,
        IReadOnlyDictionary<long, ProductoPgRegistro> productById)
    {
        if (products.Count != cartItems.Count)
        {
            throw new KeyNotFoundException("Uno o mas productos del carrito no existen.");
        }

        foreach (var item in cartItems)
        {
            var product = productById[item.IdProducto];
            if (product.Estado != ProductStatuses.Available)
            {
                throw new InvalidOperationException($"El producto {product.NombreProducto} no esta disponible.");
            }

            if (product.Stock < item.Cantidad)
            {
                throw new InvalidOperationException($"No hay stock suficiente de {product.NombreProducto}.");
            }
        }

        if (products.Any(product => stores.All(store => store.IdTienda != product.IdTienda)))
        {
            throw new InvalidOperationException("Uno o mas productos no tienen tienda asociada.");
        }
    }
}
