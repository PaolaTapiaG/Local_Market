namespace Aplication.Services;

public static class ProductPublicationDefaults
{
    public const string DefaultAddress = "Zona no registrada";
    public const string DefaultCategory = "General";
    public const string DefaultCity = "Tarija";
    public const string DefaultDepartment = "Tarija";
    public const string DefaultImageUrl = "/productos/sin-imagen.svg";
    public const string DefaultIndependentSellerName = "Vendedor independiente";
    public const decimal DefaultLatitude = -21.5355m;
    public const decimal DefaultLongitude = -64.7296m;
    public const string DefaultSellerStoreName = "Nueva tienda artesanal";
    public const string DefaultUnit = "unidad";
    public const string LocalProductDescription = "Producto local";
    public const string LocalSellerDescription = "Vendedor local registrado en Mercado Local.";
    public const string LocalStoreDescription = "Tienda local de productos artesanales.";

    public static string TextOrDefault(string? value, string fallback)
    {
        return string.IsNullOrWhiteSpace(value) ? fallback : value.Trim();
    }
}
