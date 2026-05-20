using Dominio.Entities;

namespace Aplication.Contracts;

public interface IGeolocationService
{
    Task<GeoPoint?> ResolveAsync(string address, CancellationToken cancellationToken);
}
