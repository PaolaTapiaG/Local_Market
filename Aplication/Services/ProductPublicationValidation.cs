using System.Globalization;
using System.Text;
using Aplication.DTOs;

namespace Aplication.Services;

public interface IProductPublicationValidator
{
    ProductPublicationValidationResult Validate(ProductPublicationDraft draft);
}

public sealed record ProductPublicationValidationResult(IReadOnlyCollection<string> Errors)
{
    public bool IsValid => Errors.Count == 0;

    public static ProductPublicationValidationResult Valid { get; } = new(Array.Empty<string>());
}

public sealed class ProductPublicationValidationException(IReadOnlyCollection<string> errors)
    : InvalidOperationException("La publicacion del producto no cumple las reglas de Mercado Local.")
{
    public IReadOnlyCollection<string> Errors { get; } = errors;
}

public sealed class ProductPublicationValidator : IProductPublicationValidator
{
    private readonly ProductValidationHandler _firstHandler;

    public ProductPublicationValidator(ProductValidationHandler firstHandler)
    {
        _firstHandler = firstHandler;
    }

    public static ProductPublicationValidator CreateDefault()
    {
        var required = new RequiredProductFieldsHandler();
        var category = new AllowedProductCategoryHandler();
        var content = new ProhibitedProductContentHandler();
        var commercial = new CommercialProductRulesHandler();
        var location = new ProductLocationHandler();

        required
            .SetNext(category)
            .SetNext(content)
            .SetNext(commercial)
            .SetNext(location);

        return new ProductPublicationValidator(required);
    }

    public ProductPublicationValidationResult Validate(ProductPublicationDraft draft)
    {
        var context = new ProductValidationContext(draft);
        _firstHandler.Handle(context);

        return context.Errors.Count == 0
            ? ProductPublicationValidationResult.Valid
            : new ProductPublicationValidationResult(context.Errors);
    }
}

public abstract class ProductValidationHandler
{
    private ProductValidationHandler? _next;

    public ProductValidationHandler SetNext(ProductValidationHandler next)
    {
        _next = next;
        return next;
    }

    public void Handle(ProductValidationContext context)
    {
        ValidateCore(context);
        _next?.Handle(context);
    }

    protected abstract void ValidateCore(ProductValidationContext context);
}

public sealed class ProductValidationContext(ProductPublicationDraft draft)
{
    private readonly List<string> _errors = [];

    public ProductPublicationDraft Draft { get; } = draft;
    public IReadOnlyCollection<string> Errors => _errors;

    public void AddError(string message)
    {
        _errors.Add(message);
    }
}

public sealed class RequiredProductFieldsHandler : ProductValidationHandler
{
    protected override void ValidateCore(ProductValidationContext context)
    {
        var draft = context.Draft;

        if (draft.PublisherKind == ProductPublisherKind.Seller && (draft.SellerUserId is null or <= 0))
        {
            context.AddError("El vendedor es obligatorio para publicar productos.");
        }

        if (string.IsNullOrWhiteSpace(draft.Name))
        {
            context.AddError("El nombre del producto es obligatorio.");
        }

        if (string.IsNullOrWhiteSpace(draft.Category))
        {
            context.AddError("La categoria del producto es obligatoria.");
        }

        if (string.IsNullOrWhiteSpace(draft.StoreName) && draft.PublisherKind == ProductPublisherKind.Admin)
        {
            context.AddError("El negocio artesano es obligatorio para productos creados desde administracion.");
        }
    }
}

public sealed class AllowedProductCategoryHandler : ProductValidationHandler
{
    protected override void ValidateCore(ProductValidationContext context)
    {
        if (!ProductPublicationPolicy.IsAllowedCategory(context.Draft.Category))
        {
            context.AddError("La categoria debe pertenecer a artesanias o productos locales permitidos.");
        }
    }
}

public sealed class ProhibitedProductContentHandler : ProductValidationHandler
{
    protected override void ValidateCore(ProductValidationContext context)
    {
        var draft = context.Draft;

        if (ProductPublicationPolicy.ContainsProhibitedTerm($"{draft.Name} {draft.Description} {draft.Category}"))
        {
            context.AddError("El producto contiene terminos prohibidos o no permitidos por Mercado Local.");
        }
    }
}

public sealed class CommercialProductRulesHandler : ProductValidationHandler
{
    protected override void ValidateCore(ProductValidationContext context)
    {
        var draft = context.Draft;

        if (draft.Price <= 0)
        {
            context.AddError("El precio debe ser mayor a cero.");
        }

        if (draft.Stock < 0)
        {
            context.AddError("El stock no puede ser negativo.");
        }
    }
}

public sealed class ProductLocationHandler : ProductValidationHandler
{
    protected override void ValidateCore(ProductValidationContext context)
    {
        var latitude = context.Draft.Latitude;
        var longitude = context.Draft.Longitude;

        if (latitude is null || longitude is null)
        {
            context.AddError("La ubicacion de la tienda es obligatoria para publicar productos cercanos.");
            return;
        }

        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180)
        {
            context.AddError("La ubicacion de la tienda debe tener coordenadas validas.");
        }
    }
}

internal static class TextNormalizer
{
    public static string Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        var normalized = value.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(normalized.Length);

        foreach (var character in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(character);
            }
        }

        return builder.ToString().Normalize(NormalizationForm.FormC);
    }
}
