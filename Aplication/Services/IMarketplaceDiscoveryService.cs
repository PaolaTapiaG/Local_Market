using Aplication.DTOs;

namespace Aplication.Services;

public interface IMarketplaceDiscoveryService
{
    Task<MarketplaceSearchResponse> SearchNearbyAsync(MarketplaceSearchRequest request, CancellationToken cancellationToken);
    Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken);
}
