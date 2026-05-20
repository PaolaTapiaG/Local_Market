namespace Infraestructura.Options;

public sealed class OpenStreetMapOptions
{
    public const string SectionName = "OpenStreetMap";

    public string SearchEndpoint { get; init; } = "https://nominatim.openstreetmap.org/search";
    public string UserAgent { get; init; } = "Practica2Marketplace/1.0";
}
