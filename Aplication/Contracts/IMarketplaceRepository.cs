using Dominio.Entities;

namespace Aplication.Contracts;

public interface IMarketplaceRepository
{
    Task<IReadOnlyCollection<Product>> GetProductsAsync(CancellationToken cancellationToken);
    Task<Product?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken);
    Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken);
}
