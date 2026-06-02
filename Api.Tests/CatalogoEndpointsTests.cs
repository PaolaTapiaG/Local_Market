using System.Net;
using System.Net.Http.Json;

namespace Api.Tests;

public sealed class CatalogoEndpointsTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task GetCategorias_ShouldReturnSeedCategories()
    {
        var categorias = await _client.GetFromJsonAsync<string[]>("/api/catalogo/categorias");

        Assert.NotNull(categorias);
        Assert.Contains("Textiles", categorias);
        Assert.Contains("Ceramica", categorias);
        Assert.Contains("Alimentos", categorias);
    }

    [Fact]
    public async Task GetProductosCercanos_WhenCategoryIsTextiles_ShouldReturnOnlyTextiles()
    {
        var response = await _client.GetFromJsonAsync<MarketplaceSearchResponseTest>(
            "/api/catalogo/productos-cercanos?categoria=Textiles&latitud=-21.5355&longitud=-64.7296");

        Assert.NotNull(response);
        Assert.NotEmpty(response.Items);
        Assert.All(response.Items, item => Assert.Equal("Textiles", item.Category));
        Assert.Contains(response.Items, item => item.ImageUrl == "/productos/manta-andina.svg");
    }


}
