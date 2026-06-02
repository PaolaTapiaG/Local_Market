using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

public sealed class CheckoutEndpointsTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task PostPagoLocal_WhenPickupIsSelected_ShouldReturnTotalWithoutDelivery()
    {
        var product = await _client.GetAvailableProductAsync();
        var response = await _client.PostAsJsonAsync(
            "/api/pedidos/pago-local",
            new
            {
                productId = product.ProductId,
                customerName = "Paola Andrea",
                customerAddress = "Ubicacion actual",
                deliveryMode = "recojo",
                latitude = -21.5355,
                longitude = -64.7296
            });

        await response.ShouldBeSuccessAsync();
        var payment = await response.Content.ReadFromJsonAsync<CreatePaymentResponseTest>();

        Assert.NotNull(payment);
        Assert.Equal("recojo", payment.DeliveryMode);
        Assert.Equal(product.Price, payment.ProductAmount);
        Assert.Equal(0m, payment.DeliveryAmount);
        Assert.Equal(product.Price, payment.TotalAmount);
        Assert.StartsWith("QR-LOCAL-", payment.PaymentReference);
        Assert.StartsWith("data:image/svg+xml;base64,", payment.QrUrl);
    }

    [Fact]
    public async Task PostPagoLocal_WhenPaymentIsCreated_ShouldAllowReceiptLookup()
    {
        var product = await _client.GetAvailableProductAsync();
        var paymentResponse = await _client.PostAsJsonAsync(
            "/api/pedidos/pago-local",
            new
            {
                productId = product.ProductId,
                customerName = "Paola Andrea",
                customerAddress = "Ubicacion actual",
                deliveryMode = "entrega",
                latitude = -21.5355,
                longitude = -64.7296
            });
        await paymentResponse.ShouldBeSuccessAsync();
        var payment = await paymentResponse.Content.ReadFromJsonAsync<CreatePaymentResponseTest>();

        var receiptResponse = await _client.GetAsync($"/api/pagos/qr-local/comprobante?referencia={payment!.PaymentReference}");
        var receiptHtml = await receiptResponse.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, receiptResponse.StatusCode);
        Assert.Contains("Comprobante de pago local", receiptHtml);
        Assert.Contains(payment.PaymentReference, receiptHtml);
    }

    [Fact]
    public async Task PostCarritoCheckout_WhenCartHasSeveralProducts_ShouldCreateSingleOrderAndReceipt()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var firstProductName = $"Canasta carrito {suffix}";
        var secondProductName = $"Miel carrito {suffix}";

        await _client.PublishProductAsync(firstProductName, "Decoracion", 35m, 6);
        await _client.PublishProductAsync(secondProductName, "Alimentos", 45m, 6);

        using var portal = await _client.GetPortalSummaryAsync();
        var root = portal.RootElement;
        var buyerId = root.GetActiveBuyerId();
        var paymentMethodId = root.GetPaymentMethodId("QR LOCAL");
        var firstProductId = root.GetProductId(firstProductName);
        var secondProductId = root.GetProductId(secondProductName);

        var checkoutResponse = await _client.PostAsJsonAsync(
            "/api/portal/comprador/carrito/checkout",
            new
            {
                idUsuario = buyerId,
                tipoEntrega = "DELIVERY",
                distanciaKm = 2.5m,
                idMetodoPago = paymentMethodId,
                items = new[]
                {
                    new { idProducto = firstProductId, cantidad = 2 },
                    new { idProducto = secondProductId, cantidad = 1 }
                }
            });

        await checkoutResponse.ShouldBeSuccessAsync();
        using var checkoutDocument = JsonDocument.Parse(await checkoutResponse.Content.ReadAsStringAsync());
        var checkout = checkoutDocument.RootElement;

        Assert.True(checkout.GetProperty("idCarrito").GetInt64() > 0);
        Assert.True(checkout.GetProperty("idPedido").GetInt64() > 0);
        Assert.Equal(2, checkout.GetProperty("detalles").GetArrayLength());
        Assert.True(checkout.GetProperty("pedidosTienda").GetArrayLength() >= 1);
        Assert.Equal(115m, checkout.GetProperty("subtotal").GetDecimal());
        Assert.Equal("QR LOCAL", checkout.GetProperty("metodoPago").GetString());
        Assert.StartsWith("QR-LOCAL-", checkout.GetProperty("referenciaPago").GetString());
        Assert.StartsWith("data:image/svg+xml;base64,", checkout.GetProperty("qrDataUrl").GetString());
        Assert.Contains("/api/pagos/qr-local/comprobante", checkout.GetProperty("comprobanteUrl").GetString());

        using var updatedPortal = await _client.GetPortalSummaryAsync();
        var cartId = checkout.GetProperty("idCarrito").GetInt64();
        var savedCart = updatedPortal.RootElement
            .GetProperty("carritos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idCarrito").GetInt64() == cartId);
        var savedDetails = updatedPortal.RootElement
            .GetProperty("carritoDetalles")
            .EnumerateArray()
            .Where(item => item.GetProperty("idCarrito").GetInt64() == cartId)
            .ToArray();

        Assert.Equal("CERRADO", savedCart.GetProperty("estado").GetString());
        Assert.Equal(2, savedDetails.Length);
    }

    [Fact]
    public async Task PutConfirmarPagoQr_WhenSellerApproves_ShouldMarkPaymentAndOrderAsPaid()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var productName = $"QR vendedor {suffix}";
        await _client.PublishProductAsync(productName, "Ceramica", 52m, 5);

        using var portal = await _client.GetPortalSummaryAsync();
        var root = portal.RootElement;
        var buyerId = root.GetActiveBuyerId();
        var productId = root.GetProductId(productName);
        var paymentMethodId = root.GetPaymentMethodId("QR LOCAL");

        var checkoutResponse = await _client.PostAsJsonAsync(
            "/api/portal/comprador/carrito/checkout",
            new
            {
                idUsuario = buyerId,
                tipoEntrega = "DELIVERY",
                distanciaKm = 1.5m,
                idMetodoPago = paymentMethodId,
                items = new[] { new { idProducto = productId, cantidad = 1 } }
            });
        await checkoutResponse.ShouldBeSuccessAsync();

        using var checkoutDocument = JsonDocument.Parse(await checkoutResponse.Content.ReadAsStringAsync());
        var orderId = checkoutDocument.RootElement.GetProperty("idPedido").GetInt64();

        using var pendingPortal = await _client.GetPortalSummaryAsync();
        var pendingRoot = pendingPortal.RootElement;
        var payment = pendingRoot
            .GetProperty("pagos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == orderId);
        var sellerId = pendingRoot.GetSellerUserIdByProductId(productId);

        var confirmResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/pagos/{payment.GetProperty("idPago").GetInt64()}/confirmar",
            new { idUsuario = sellerId, observacion = "Pago QR verificado en prueba." });
        await confirmResponse.ShouldBeSuccessAsync();

        using var paidPortal = await _client.GetPortalSummaryAsync();
        var paidRoot = paidPortal.RootElement;
        var savedPayment = paidRoot
            .GetProperty("pagos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == orderId);
        var savedOrder = paidRoot
            .GetProperty("pedidos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == orderId);

        Assert.Equal("APROBADO", savedPayment.GetProperty("estadoPago").GetString());
        Assert.Equal("PAGADO", savedOrder.GetProperty("estadoPedido").GetString());
    }

    [Fact]
    public async Task PostCarritoCheckout_WhenSeveralSellersUseQr_ShouldCreateOnePaymentPerStore()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var firstProductName = $"Multi QR A {suffix}";
        var secondProductName = $"Multi QR B {suffix}";
        await _client.PublishProductAsync(firstProductName, "Ceramica", 40m, 5);
        await _client.PublishProductAsync(secondProductName, "Textiles", 60m, 5);
        using var portal = await _client.GetPortalSummaryAsync();
        var root = portal.RootElement;
        var buyerId = root.GetActiveBuyerId();
        var paymentMethodId = root.GetPaymentMethodId("QR LOCAL");
        var firstProductId = root.GetProductId(firstProductName);
        var secondProductId = root.GetProductId(secondProductName);

        var checkoutResponse = await _client.PostAsJsonAsync(
            "/api/portal/comprador/carrito/checkout",
            new
            {
                idUsuario = buyerId,
                tipoEntrega = "DELIVERY",
                distanciaKm = 2m,
                idMetodoPago = paymentMethodId,
                items = new[] { new { idProducto = firstProductId, cantidad = 1 }, new { idProducto = secondProductId, cantidad = 1 } }
            });
        await checkoutResponse.ShouldBeSuccessAsync();
        using var checkout = JsonDocument.Parse(await checkoutResponse.Content.ReadAsStringAsync());
        var orderId = checkout.RootElement.GetProperty("idPedido").GetInt64();
        var storePayments = checkout.RootElement.GetProperty("pagosTienda").EnumerateArray().ToArray();
        Assert.Equal(2, checkout.RootElement.GetProperty("pedidosTienda").GetArrayLength());
        Assert.Equal(2, storePayments.Length);
        Assert.All(storePayments, payment => Assert.True(payment.GetProperty("idPedidoTienda").GetInt64() > 0));
        Assert.All(storePayments, payment => Assert.StartsWith("QR-LOCAL-", payment.GetProperty("referenciaPago").GetString()));
        using var pendingPortal = await _client.GetPortalSummaryAsync();
        var persistedPayments = pendingPortal.RootElement
            .GetProperty("pagos")
            .EnumerateArray()
            .Where(item => item.GetProperty("idPedido").GetInt64() == orderId)
            .ToArray();
        Assert.Equal(2, persistedPayments.Length);

        var firstPayment = persistedPayments[0];
        var firstStoreOrderId = firstPayment.GetProperty("idPedidoTienda").GetInt64();
        var sellerId = pendingPortal.RootElement.GetSellerUserIdByStoreOrderId(firstStoreOrderId);
        var confirmResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/pagos/{firstPayment.GetProperty("idPago").GetInt64()}/confirmar",
            new { idUsuario = sellerId, observacion = "Confirmacion parcial." });
        await confirmResponse.ShouldBeSuccessAsync();

        using var partialPortal = await _client.GetPortalSummaryAsync();
        var savedOrder = partialPortal.RootElement
            .GetProperty("pedidos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == orderId);
        Assert.Equal("PAGO_PARCIAL", savedOrder.GetProperty("estadoPedido").GetString());
    }

}
