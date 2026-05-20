using Aplication.DTOs;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/geolocalizacion")]
public sealed class GeolocationController(IGeolocationFacade geolocationFacade) : ControllerBase
{
    [HttpGet("resolver")]
    [HttpGet("~/api/geolocation/resolve")]
    public async Task<ActionResult<GeocodingResultDto>> ResolverDireccion(
        [FromQuery(Name = "direccion")] string? direccion,
        [FromQuery(Name = "address")] string? address,
        CancellationToken cancellationToken)
    {
        var direccionBusqueda = direccion ?? address;

        if (string.IsNullOrWhiteSpace(direccionBusqueda))
        {
            return BadRequest("La direccion es obligatoria.");
        }

        var result = await geolocationFacade.ResolveAddressAsync(direccionBusqueda, cancellationToken);
        return Ok(result);
    }
}
