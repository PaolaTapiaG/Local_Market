using Aplication.DTOs;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/catalogo")]
public sealed class MarketplaceController(IMarketplaceDiscoveryService marketplaceDiscoveryService) : ControllerBase
{
    [HttpGet("productos-cercanos")]
    [HttpGet("~/api/marketplace/nearby-products")]
    public async Task<ActionResult<MarketplaceSearchResponse>> ObtenerProductosCercanos(
        [FromQuery(Name = "direccion")] string? direccion,
        [FromQuery(Name = "address")] string? address,
        [FromQuery(Name = "categoria")] string? categoria,
        [FromQuery(Name = "category")] string? category,
        [FromQuery(Name = "latitud")] double? latitud,
        [FromQuery(Name = "latitude")] double? latitude,
        [FromQuery(Name = "longitud")] double? longitud,
        [FromQuery(Name = "longitude")] double? longitude,
        CancellationToken cancellationToken)
    {
        var response = await marketplaceDiscoveryService.SearchNearbyAsync(
            new MarketplaceSearchRequest
            {
                Address = direccion ?? address,
                Category = categoria ?? category,
                Latitude = latitud ?? latitude,
                Longitude = longitud ?? longitude
            },
            cancellationToken);

        return Ok(response);
    }

    [HttpGet("categorias")]
    [HttpGet("~/api/marketplace/categories")]
    public async Task<ActionResult<IReadOnlyCollection<string>>> ObtenerCategorias(CancellationToken cancellationToken)
    {
        var categories = await marketplaceDiscoveryService.GetCategoriesAsync(cancellationToken);
        return Ok(categories);
    }
}
