namespace Aplication.DTOs;

public sealed class MarketplaceSearchResponse
{
    public required string SearchOrigin { get; init; }
    public required IReadOnlyCollection<MarketplaceItemDto> Items { get; init; }
}
