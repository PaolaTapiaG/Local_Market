namespace Api.Tests;

public sealed class MarketplaceSearchResponseTest
{
    public string SearchOrigin { get; set; } = string.Empty;
    public MarketplaceItemTest[] Items { get; set; } = Array.Empty<MarketplaceItemTest>();
}

public sealed class MarketplaceItemTest
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public decimal Price { get; set; }
}

public sealed class CreatePaymentResponseTest
{
    public decimal ProductAmount { get; set; }
    public decimal DeliveryAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string DeliveryMode { get; set; } = string.Empty;
    public string PaymentReference { get; set; } = string.Empty;
    public string QrUrl { get; set; } = string.Empty;
}
