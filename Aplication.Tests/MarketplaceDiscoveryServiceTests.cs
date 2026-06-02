using Aplication.Contracts;
using Aplication.DTOs;
using Aplication.Services;
using Dominio.Entities;

namespace Aplication.Tests;

public sealed class MarketplaceDiscoveryServiceTests
{
    [Fact]
    public async Task SearchNearbyAsync_WhenCategoryIsProvided_ShouldReturnOnlyMatchingProducts()
    {
        var service = new MarketplaceDiscoveryService(
            new FakeMarketplaceRepository(),
            new FakeGeolocationService(),
            new DeliveryEstimatorService());

        var result = await service.SearchNearbyAsync(
            new MarketplaceSearchRequest
            {
                Address = "Ubicacion actual en tiempo real",
                Category = "Textiles",
                Latitude = -21.5355,
                Longitude = -64.7296
            },
            CancellationToken.None);

        var item = Assert.Single(result.Items);
        Assert.Equal("Textiles", item.Category);
        Assert.Equal("Manta andina tejida a mano", item.ProductName);
        Assert.Equal("Ubicacion actual en tiempo real", result.SearchOrigin);
    }

    [Fact]
    public async Task SearchNearbyAsync_WhenAddressIsResolved_ShouldUseGeolocationProvider()
    {
        var geolocation = new FakeGeolocationService();
        var service = new MarketplaceDiscoveryService(
            new FakeMarketplaceRepository(),
            geolocation,
            new DeliveryEstimatorService());

        var result = await service.SearchNearbyAsync(
            new MarketplaceSearchRequest
            {
                Address = "Plaza Luis de Fuentes",
                Category = ""
            },
            CancellationToken.None);

        Assert.True(geolocation.WasCalled);
        Assert.Equal("Plaza Luis de Fuentes", result.SearchOrigin);
        Assert.Equal(2, result.Items.Count);
    }

    private sealed class FakeMarketplaceRepository : IMarketplaceRepository
    {
        private readonly Product[] _products =
        {
            new()
            {
                Id = Guid.NewGuid(),
                VendorId = Guid.NewGuid(),
                VendorName = "Tejidos Illimani",
                Name = "Manta andina tejida a mano",
                Category = "Textiles",
                Description = "Manta artesanal.",
                Price = 180m,
                Currency = "BOB",
                SupportsLocalDelivery = true,
                Location = new GeoPoint(-21.5355, -64.7296),
                ImageUrl = "/productos/manta-andina.svg",
                Tags = new[] { "Textiles" }
            },
            new()
            {
                Id = Guid.NewGuid(),
                VendorId = Guid.NewGuid(),
                VendorName = "Ceramica Valle",
                Name = "Juego de tazas de ceramica",
                Category = "Ceramica",
                Description = "Tazas pintadas a mano.",
                Price = 95m,
                Currency = "BOB",
                SupportsLocalDelivery = true,
                Location = new GeoPoint(-21.5310, -64.7310),
                ImageUrl = "/productos/tazas-ceramica.svg",
                Tags = new[] { "Ceramica" }
            }
        };

        public Task<IReadOnlyCollection<Product>> GetProductsAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyCollection<Product>>(_products);
        }

        public Task<Product?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken)
        {
            return Task.FromResult(_products.FirstOrDefault(product => product.Id == productId));
        }

        public Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyCollection<string>>(new[] { "Ceramica", "Textiles" });
        }
    }

    private sealed class FakeGeolocationService : IGeolocationService
    {
        public bool WasCalled { get; private set; }

        public Task<GeoPoint?> ResolveAsync(string address, CancellationToken cancellationToken)
        {
            WasCalled = true;
            return Task.FromResult<GeoPoint?>(new GeoPoint(-21.5355, -64.7296));
        }
    }
}
