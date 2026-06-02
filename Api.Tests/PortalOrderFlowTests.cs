using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

public sealed class PortalOrderFlowTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task ConfirmarEntregaComprador_WhenQrIsStillPending_ShouldNotApprovePayment()
    {
        var order = await CreateQrCheckoutAsync($"Entrega comprador {Guid.NewGuid():N}"[..28]);

        var response = await _client.PutAsJsonAsync(
            $"/api/portal/comprador/pedidos/{order.StoreOrderId}/confirmar-entrega",
            new { idUsuario = order.BuyerId });
        await response.ShouldBeSuccessAsync();

        using var portal = await _client.GetPortalSummaryAsync();
        var payment = portal.RootElement
            .GetProperty("pagos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == order.OrderId);

        Assert.Equal("PENDIENTE", payment.GetProperty("estadoPago").GetString());
    }

    [Fact]
    public async Task ActualizarEstadoPedidoVendedor_WhenQrIsApproved_ShouldMoveOrderToPreparation()
    {
        var order = await CreateQrCheckoutAsync($"Estado vendedor {Guid.NewGuid():N}"[..27]);

        await ConfirmQrPaymentAsync(order);

        var statusResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/pedidos/{order.StoreOrderId}/estado",
            new { idUsuario = order.SellerId, estadoTienda = "EN_PREPARACION" });
        await statusResponse.ShouldBeSuccessAsync();

        using var portal = await _client.GetPortalSummaryAsync();
        var storeOrder = portal.RootElement
            .GetProperty("pedidoTiendas")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedidoTienda").GetInt64() == order.StoreOrderId);
        var delivery = portal.RootElement
            .GetProperty("entregas")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedidoTienda").GetInt64() == order.StoreOrderId);

        Assert.Equal("EN_PREPARACION", storeOrder.GetProperty("estadoTienda").GetString());
        Assert.Equal("PREPARANDO", delivery.GetProperty("estadoEntrega").GetString());
    }

    [Fact]
    public async Task ActualizarEstadoPedidoVendedor_WhenPickupIsDelivered_ShouldMarkDeliveryAsPickedUp()
    {
        var order = await CreateQrCheckoutAsync($"Recojo vendedor {Guid.NewGuid():N}"[..27], "RECOJO_EN_TIENDA");

        await ConfirmQrPaymentAsync(order);

        var statusResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/pedidos/{order.StoreOrderId}/estado",
            new { idUsuario = order.SellerId, estadoTienda = "ENTREGADO" });
        await statusResponse.ShouldBeSuccessAsync();

        using var portal = await _client.GetPortalSummaryAsync();
        var delivery = portal.RootElement
            .GetProperty("entregas")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedidoTienda").GetInt64() == order.StoreOrderId);

        Assert.Equal("RECOGIDO", delivery.GetProperty("estadoEntrega").GetString());
    }

    [Fact]
    public async Task ObtenerFacturaQr_WhenReferenceExists_ShouldReturnPrintableInvoice()
    {
        var order = await CreateQrCheckoutAsync($"Factura local {Guid.NewGuid():N}"[..24]);

        var response = await _client.GetAsync($"/api/pagos/qr-local/factura?referencia={order.PaymentReference}");
        var html = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("Factura local", html);
        Assert.Contains(order.PaymentReference, html);
    }

    private async Task ConfirmQrPaymentAsync(PortalCheckoutResult order)
    {
        using var pendingPortal = await _client.GetPortalSummaryAsync();
        var payment = pendingPortal.RootElement
            .GetProperty("pagos")
            .EnumerateArray()
            .Single(item => item.GetProperty("idPedido").GetInt64() == order.OrderId);

        var confirmResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/pagos/{payment.GetProperty("idPago").GetInt64()}/confirmar",
            new { idUsuario = order.SellerId, observacion = "Pago verificado." });
        await confirmResponse.ShouldBeSuccessAsync();
    }

    private async Task<PortalCheckoutResult> CreateQrCheckoutAsync(
        string productName,
        string deliveryType = "DELIVERY")
    {
        await _client.PublishProductAsync(productName, "Ceramica", 58m, 5);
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
                tipoEntrega = deliveryType,
                distanciaKm = 2.5m,
                idMetodoPago = paymentMethodId,
                items = new[] { new { idProducto = productId, cantidad = 1 } }
            });
        await checkoutResponse.ShouldBeSuccessAsync();

        using var checkout = JsonDocument.Parse(await checkoutResponse.Content.ReadAsStringAsync());
        return new PortalCheckoutResult(
            buyerId,
            root.GetSellerUserIdByProductId(productId),
            checkout.RootElement.GetProperty("idPedido").GetInt64(),
            checkout.RootElement.GetProperty("pedidosTienda")[0].GetProperty("idPedidoTienda").GetInt64(),
            checkout.RootElement.GetProperty("referenciaPago").GetString() ?? string.Empty);
    }

    private sealed record PortalCheckoutResult(
        long BuyerId,
        long SellerId,
        long OrderId,
        long StoreOrderId,
        string PaymentReference);
}
