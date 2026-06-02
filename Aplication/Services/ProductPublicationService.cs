using Aplication.Contracts;
using Aplication.DTOs;

namespace Aplication.Services;

public interface IProductPublicationService
{
    Task<ProductPublicationResult> PublishAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken);
}

public sealed class ProductPublicationService(
    IProductPublicationValidator validator,
    IProductPublicationRepository repository) : IProductPublicationService
{
    public async Task<ProductPublicationResult> PublishAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken)
    {
        var validation = validator.Validate(draft);
        if (!validation.IsValid)
        {
            throw new ProductPublicationValidationException(validation.Errors);
        }

        return await repository.PublishAsync(draft, cancellationToken);
    }
}
