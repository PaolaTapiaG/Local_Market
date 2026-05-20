using Aplication.DTOs;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/ubicaciones")]
public sealed class LocationsController(IMarketplaceDiscoveryService marketplaceDiscoveryService) : ControllerBase
{
    [HttpPost("productos-cercanos")]
    [HttpPost("~/api/locations/nearby-products")]
    public async Task<ActionResult<MarketplaceSearchResponse>> ObtenerProductosCercanosPorUbicacion(
        [FromBody] NearbyProductsByLocationRequest request,
        CancellationToken cancellationToken)
    {
        var response = await marketplaceDiscoveryService.SearchNearbyAsync(
            new MarketplaceSearchRequest
            {
                Address = request.Address ?? "Ubicacion actual en tiempo real",
                Category = request.Category,
                Latitude = request.Latitude,
                Longitude = request.Longitude
            },
            cancellationToken);

        return Ok(response);
    }
}
