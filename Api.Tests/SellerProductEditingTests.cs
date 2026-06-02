using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

public sealed class SellerProductEditingTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task EditarProductoVendedor_WhenStockChanges_ShouldUpdateAvailabilityStatus()
    {
        using var portal = await _client.GetPortalSummaryAsync();
        var store = portal.RootElement.GetProperty("tiendas").EnumerateArray().First();
        var sellerId = store.GetProperty("idUsuario").GetInt64();
        var storeId = store.GetProperty("idTienda").GetInt64();

        var createResponse = await _client.PostAsJsonAsync(
            "/api/portal/vendedor/productos",
            new
            {
                idUsuario = sellerId,
                idTienda = storeId,
                nombreProducto = $"Stock vendedor {Guid.NewGuid():N}"[..30],
                descripcion = "Pieza artesanal de ceramica para validar stock del vendedor.",
                precio = 35m,
                stock = 0,
                unidadMedida = "unidad",
                categoria = "Ceramica",
                urlImagen = "/productos/tazas-ceramica.svg",
                vendedorConTienda = true,
                nombreTienda = store.GetProperty("nombreTienda").GetString(),
                direccionTexto = store.GetProperty("direccionTexto").GetString(),
                ciudad = store.GetProperty("ciudad").GetString(),
                departamento = store.GetProperty("departamento").GetString(),
                latitud = store.GetProperty("latitud").GetDecimal(),
                longitud = store.GetProperty("longitud").GetDecimal(),
                entregaDomicilio = true,
                recojoEnTienda = true
            });
        await createResponse.ShouldBeSuccessAsync();

        using var createdJson = JsonDocument.Parse(await createResponse.Content.ReadAsStringAsync());
        var productId = createdJson.RootElement.GetProperty("idProducto").GetInt64();

        var restockResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/productos/{productId}",
            new
            {
                idUsuario = sellerId,
                idProducto = productId,
                stock = 8
            });
        await restockResponse.ShouldBeSuccessAsync();

        using var restockedJson = JsonDocument.Parse(await restockResponse.Content.ReadAsStringAsync());
        Assert.Equal(8, restockedJson.RootElement.GetProperty("stock").GetInt32());
        Assert.Equal("DISPONIBLE", restockedJson.RootElement.GetProperty("estado").GetString());

        var outOfStockResponse = await _client.PutAsJsonAsync(
            $"/api/portal/vendedor/productos/{productId}",
            new
            {
                idUsuario = sellerId,
                idProducto = productId,
                stock = 0
            });
        await outOfStockResponse.ShouldBeSuccessAsync();

        using var outOfStockJson = JsonDocument.Parse(await outOfStockResponse.Content.ReadAsStringAsync());
        Assert.Equal(0, outOfStockJson.RootElement.GetProperty("stock").GetInt32());
        Assert.Equal("AGOTADO", outOfStockJson.RootElement.GetProperty("estado").GetString());
    }
}
