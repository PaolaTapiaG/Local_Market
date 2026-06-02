using Aplication.Contracts;
using Aplication.DTOs;
using Aplication.Services;

namespace Aplication.Tests;

public sealed class ProductPublicationServiceTests
{
    [Fact]
    public async Task PublishAsync_WhenDraftIsValid_ShouldPersistThroughRepository()
    {
        var repository = new CapturingProductPublicationRepository();
        var service = new ProductPublicationService(ProductPublicationValidator.CreateDefault(), repository);
        var draft = CreateValidDraft();

        var result = await service.PublishAsync(draft, CancellationToken.None);

        Assert.True(repository.WasCalled);
        Assert.Equal(101, result.ProductId);
        Assert.Equal("Cuenco de ceramica tradicional", repository.LastDraft?.Name);
    }

    [Fact]
    public async Task PublishAsync_WhenDraftIsInvalid_ShouldNotPersist()
    {
        var repository = new CapturingProductPublicationRepository();
        var service = new ProductPublicationService(ProductPublicationValidator.CreateDefault(), repository);
        var draft = CreateValidDraft() with
        {
            Name = "Droga no permitida",
            Category = "Producto ilegal"
        };

        var exception = await Assert.ThrowsAsync<ProductPublicationValidationException>(() =>
            service.PublishAsync(draft, CancellationToken.None));

        Assert.False(repository.WasCalled);
        Assert.NotEmpty(exception.Errors);
    }

    private static ProductPublicationDraft CreateValidDraft()
    {
        return new ProductPublicationDraft
        {
            PublisherKind = ProductPublisherKind.Seller,
            SellerUserId = 12,
            Name = "Cuenco de ceramica tradicional",
            Description = "Pieza de ceramica artesanal hecha a mano.",
            Price = 140m,
            Stock = 10,
            Unit = "unidad",
            Category = "Ceramica",
            ImageUrl = "/productos/tazas-ceramica.svg",
            SellerHasStore = true,
            StoreName = "Ceramica Andina",
            StoreDescription = "Tienda artesanal local.",
            Address = "Av. 6 de Agosto N 2450",
            City = "La Paz",
            Department = "La Paz",
            Latitude = -16.495199m,
            Longitude = -68.133824m,
            HomeDelivery = true,
            StorePickup = true
        };
    }

    private sealed class CapturingProductPublicationRepository : IProductPublicationRepository
    {
        public ProductPublicationDraft? LastDraft { get; private set; }
        public bool WasCalled { get; private set; }

        public Task<ProductPublicationResult> PublishAsync(
            ProductPublicationDraft draft,
            CancellationToken cancellationToken)
        {
            WasCalled = true;
            LastDraft = draft;

            return Task.FromResult(new ProductPublicationResult
            {
                ProductId = 101,
                StoreId = 21,
                CategoryId = 7,
                ImageUrl = "/productos/tazas-ceramica.svg",
                ProductName = draft.Name,
                CategoryName = draft.Category,
                StoreName = draft.StoreName ?? "Ceramica Andina",
                Price = draft.Price,
                Stock = draft.Stock,
                Latitude = draft.Latitude ?? -16.495199m,
                Longitude = draft.Longitude ?? -68.133824m,
                Status = "DISPONIBLE"
            });
        }
    }
}
