using Aplication.DTOs;

namespace Aplication.Services;

public interface IGeolocationFacade
{
    Task<GeocodingResultDto> ResolveAddressAsync(string address, CancellationToken cancellationToken);
}
