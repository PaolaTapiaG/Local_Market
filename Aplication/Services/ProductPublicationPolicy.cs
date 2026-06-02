namespace Aplication.Services;

public static class ProductPublicationPolicy
{
    private static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "alimentos",
        "artesanias",
        "arte y coleccionables",
        "ceramica",
        "cesteria",
        "cuero",
        "decoracion",
        "decoracion del hogar",
        "general",
        "joyeria",
        "madera",
        "miel y productos",
        "productos locales",
        "tejidos",
        "textiles"
    };

    private static readonly string[] ProhibitedTerms =
    [
        "alcohol",
        "arma",
        "armas",
        "cocaina",
        "droga",
        "explosivo",
        "falsificado",
        "marihuana",
        "medicamento",
        "municion",
        "pornografia",
        "tabaco"
    ];

    public static bool IsAllowedCategory(string? category)
    {
        return AllowedCategories.Contains(TextNormalizer.Normalize(category));
    }

    public static bool ContainsProhibitedTerm(string text)
    {
        var normalizedText = TextNormalizer.Normalize(text);
        return ProhibitedTerms.Any(term => normalizedText.Contains(term, StringComparison.OrdinalIgnoreCase));
    }
}
