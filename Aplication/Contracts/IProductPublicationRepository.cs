using Aplication.DTOs;

namespace Aplication.Contracts;

public interface IProductPublicationRepository
{
    Task<ProductPublicationResult> PublishAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken);
}
