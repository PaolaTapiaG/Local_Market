using Aplication.Contracts;
using Dominio.Entities;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Repositories;

public sealed class EfMarketplaceRepository(MarketplaceDbContext dbContext) : IMarketplaceRepository
{
    public async Task<IReadOnlyCollection<Product>> GetProductsAsync(CancellationToken cancellationToken)
    {
        var records = await dbContext.Productos
            .AsNoTracking()
            .Include(product => product.Artesano)
            .Include(product => product.Categoria)
            .Where(product => product.Activo)
            .ToArrayAsync(cancellationToken);

        return records.Select(ToDomain).ToArray();
    }

    public async Task<Product?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken)
    {
        var record = await dbContext.Productos
            .AsNoTracking()
            .Include(product => product.Artesano)
            .Include(product => product.Categoria)
            .FirstOrDefaultAsync(product => product.Id == productId, cancellationToken);

        return record is null ? null : ToDomain(record);
    }

    public async Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Categorias
            .AsNoTracking()
            .Select(category => category.Nombre)
            .Distinct()
            .OrderBy(category => category)
            .ToArrayAsync(cancellationToken);
    }

    private static Product ToDomain(ProductoRegistro record)
    {
        return new Product
        {
            Id = record.Id,
            VendorId = record.ArtesanoId,
            VendorName = record.Artesano?.NombreNegocio ?? "Artesano local",
            Name = record.Nombre,
            Category = record.Categoria?.Nombre ?? "General",
            Description = record.Descripcion,
            Price = record.Precio,
            Currency = "BOB",
            SupportsLocalDelivery = true,
            Location = new GeoPoint(record.Latitud, record.Longitud),
            ImageUrl = record.ImagenUrl,
            Tags = new[] { record.Categoria?.Nombre ?? "artesania", record.Artesano?.Especialidad ?? "local" }
        };
    }
}
