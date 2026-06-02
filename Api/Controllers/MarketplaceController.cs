using Aplication.DTOs;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/catalogo")]
public sealed class MarketplaceController(IMarketplaceDiscoveryService marketplaceDiscoveryService) : ControllerBase
{
    [HttpGet("productos-cercanos")]
    public async Task<ActionResult<MarketplaceSearchResponse>> ObtenerProductosCercanos(
        [FromQuery(Name = "direccion")] string? direccion,
        [FromQuery(Name = "categoria")] string? categoria,
        [FromQuery(Name = "latitud")] double? latitud,
        [FromQuery(Name = "longitud")] double? longitud,
        CancellationToken cancellationToken)
    {
        var response = await marketplaceDiscoveryService.SearchNearbyAsync(
            new MarketplaceSearchRequest
            {
                Address = direccion,
                Category = categoria,
                Latitude = latitud,
                Longitude = longitud
            },
            cancellationToken);

        return Ok(response);
    }

    [HttpGet("categorias")]
    public async Task<ActionResult<IReadOnlyCollection<string>>> ObtenerCategorias(CancellationToken cancellationToken)
    {
        var categories = await marketplaceDiscoveryService.GetCategoriesAsync(cancellationToken);
        return Ok(categories);
    }
}
