namespace Aplication.DTOs;

public enum ProductPublisherKind
{
    Seller,
    Admin
}

public sealed record ProductPublicationDraft
{
    public required ProductPublisherKind PublisherKind { get; init; }
    public long? SellerUserId { get; init; }
    public long? StoreId { get; init; }
    public required string Name { get; init; }
    public string? Description { get; init; }
    public required decimal Price { get; init; }
    public required int Stock { get; init; }
    public string? Unit { get; init; }
    public required string Category { get; init; }
    public string? ImageUrl { get; init; }
    public bool SellerHasStore { get; init; }
    public string? StoreName { get; init; }
    public string? StoreDescription { get; init; }
    public string? Address { get; init; }
    public string? City { get; init; }
    public string? Department { get; init; }
    public decimal? Latitude { get; init; }
    public decimal? Longitude { get; init; }
    public bool HomeDelivery { get; init; }
    public bool StorePickup { get; init; }
}

public sealed record ProductPublicationResult
{
    public required long ProductId { get; init; }
    public required long StoreId { get; init; }
    public required long CategoryId { get; init; }
    public required string ImageUrl { get; init; }
    public required string ProductName { get; init; }
    public required string CategoryName { get; init; }
    public required string StoreName { get; init; }
    public required decimal Price { get; init; }
    public required int Stock { get; init; }
    public required decimal Latitude { get; init; }
    public required decimal Longitude { get; init; }
    public required string Status { get; init; }
}
