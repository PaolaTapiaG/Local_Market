using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

public sealed class BuyerFeedbackEndpointsTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task PostResenaComprador_WhenProductAndStoreExist_ShouldPersistReview()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var productName = $"Resena comprador {suffix}";
        await _client.PublishProductAsync(productName, "Decoracion", 44m, 4);

        using var portal = await _client.GetPortalSummaryAsync();
        var root = portal.RootElement;
        var buyerId = root.GetActiveBuyerId();
        var productId = root.GetProductId(productName);
        var storeId = root.GetStoreIdByProductId(productId);

        var response = await _client.PostAsJsonAsync(
            "/api/portal/comprador/resenas",
            new
            {
                idUsuario = buyerId,
                idProducto = productId,
                idTienda = storeId,
                calificacion = 5,
                comentario = $"Excelente calidad {suffix}"
            });
        await response.ShouldBeSuccessAsync();

        using var updatedPortal = await _client.GetPortalSummaryAsync();
        var savedReview = updatedPortal.RootElement
            .GetProperty("resenas")
            .EnumerateArray()
            .FirstOrDefault(item =>
                item.TryGetProperty("idProducto", out var reviewProductId) &&
                reviewProductId.ValueKind == JsonValueKind.Number &&
                reviewProductId.GetInt64() == productId &&
                item.GetProperty("comentario").GetString() == $"Excelente calidad {suffix}");

        Assert.Equal(JsonValueKind.Object, savedReview.ValueKind);
        Assert.Equal(5, savedReview.GetProperty("calificacion").GetInt32());
        Assert.Equal(storeId, savedReview.GetProperty("idTienda").GetInt64());
    }
}
