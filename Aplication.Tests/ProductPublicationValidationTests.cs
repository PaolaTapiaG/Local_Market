using Aplication.DTOs;
using Aplication.Services;

namespace Aplication.Tests;

public sealed class ProductPublicationValidationTests
{
    [Fact]
    public void Validate_WhenProductIsCraftOrLocal_ShouldApprovePublication()
    {
        var validator = ProductPublicationValidator.CreateDefault();
        var draft = CreateValidDraft();

        var result = validator.Validate(draft);

        Assert.True(result.IsValid);
        Assert.Empty(result.Errors);
    }

    [Fact]
    public void Validate_WhenCategoryIsNotAllowed_ShouldRejectPublication()
    {
        var validator = ProductPublicationValidator.CreateDefault();
        var draft = CreateValidDraft() with
        {
            Category = "Electronicos importados"
        };

        var result = validator.Validate(draft);

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, error => error.Contains("categoria", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public void Validate_WhenProductContainsIllegalTerms_ShouldRejectPublication()
    {
        var validator = ProductPublicationValidator.CreateDefault();
        var draft = CreateValidDraft() with
        {
            Name = "Arma artesanal decorativa",
            Description = "Producto no permitido para publicacion"
        };

        var result = validator.Validate(draft);

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, error => error.Contains("prohibid", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public void Validate_WhenLocationIsOutsideValidCoordinates_ShouldRejectPublication()
    {
        var validator = ProductPublicationValidator.CreateDefault();
        var draft = CreateValidDraft() with
        {
            Latitude = 120m,
            Longitude = -68.133824m
        };

        var result = validator.Validate(draft);

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, error => error.Contains("ubicacion", StringComparison.OrdinalIgnoreCase));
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
}
