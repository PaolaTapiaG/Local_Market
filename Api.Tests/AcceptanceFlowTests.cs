using System.Net;
using System.Net.Http.Json;

namespace Api.Tests;

public sealed class AcceptanceFlowTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    [Trait("TestType", "Acceptance")]
    public async Task BuyerCanFindPublishedLocalProductAndCompleteLocalPaymentFlow()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var productName = $"Cuenco aceptacion {suffix}";

        var publishResponse = await _client.PostAsJsonAsync(
            "/api/admin/productos",
            new
            {
                nombre = productName,
                descripcion = "Pieza artesanal de ceramica hecha a mano para prueba de aceptacion.",
                precio = 150m,
                stock = 20,
                categoria = "Ceramica",
                nombreNegocioArtesano = $"Taller QA {suffix}",
                especialidadArtesano = "Ceramica artesanal andina",
                imagenUrl = "/productos/tazas-ceramica.svg",
                latitud = -21.5355m,
                longitud = -64.7296m
            });
        await publishResponse.ShouldBeSuccessAsync();

        var catalog = await _client.GetFromJsonAsync<MarketplaceSearchResponseTest>(
            "/api/catalogo/productos-cercanos?categoria=Ceramica&latitud=-21.5355&longitud=-64.7296");

        Assert.NotNull(catalog);
        var product = Assert.Single(catalog.Items.Where(item => item.ProductName == productName));

        var paymentResponse = await _client.PostAsJsonAsync(
            "/api/pedidos/pago-local",
            new
            {
                productId = product.ProductId,
                customerName = "Maria Fernanda Rojas",
                customerEmail = "mfer.rojas@gmail.com",
                customerAddress = "Calle 15 de Agosto #1234, Zona Sopocachi",
                customerPhone = "+59171234567",
                deliveryMode = "entrega",
                latitude = -21.5355,
                longitude = -64.7296
            });
        await paymentResponse.ShouldBeSuccessAsync();
        var payment = await paymentResponse.Content.ReadFromJsonAsync<CreatePaymentResponseTest>();

        Assert.NotNull(payment);
        Assert.Equal(product.Price, payment.ProductAmount);
        Assert.Equal("entrega", payment.DeliveryMode);
        Assert.StartsWith("QR-LOCAL-", payment.PaymentReference);

        var receiptResponse = await _client.GetAsync(
            $"/api/pagos/qr-local/comprobante?referencia={Uri.EscapeDataString(payment.PaymentReference)}");
        var receiptHtml = await receiptResponse.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, receiptResponse.StatusCode);
        Assert.Contains("Comprobante de pago local", receiptHtml);
        Assert.Contains(payment.PaymentReference, receiptHtml);
    }
}
