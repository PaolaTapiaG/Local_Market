using Aplication.Contracts;
using Dominio.Entities;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Repositories;

public sealed class EfMarketplaceRepository(MarketplacePgDbContext dbContext) : IMarketplaceRepository
{
    public async Task<IReadOnlyCollection<Product>> GetProductsAsync(CancellationToken cancellationToken)
    {
        // Materialize a lightweight projection from the database first (anonymous type),
        // then construct ProductProjection instances in memory to avoid translation errors
        var raw = await QueryProducts()
            .Select(x => new { x.Product, x.Store, x.Category, x.Image })
            .ToArrayAsync(cancellationToken);

        var records = raw
            .Select(r => new ProductProjection(r.Product, r.Store, r.Category, r.Image))
            .ToArray();

        return records
            .OrderBy(product => product.Product.NombreProducto)
            .Select(ToDomain)
            .ToArray();
    }

    public async Task<Product?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken)
    {
        if (!PgIdCodec.TryGetProductId(productId, out var postgresProductId))
        {
            return null;
        }

        var record = await QueryProducts(postgresProductId)
            .FirstOrDefaultAsync(cancellationToken);

        return record is null ? null : ToDomain(record);
    }

    public async Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Categorias
            .AsNoTracking()
            .Where(category => category.Estado == "ACTIVA")
            .Select(category => category.NombreCategoria)
            .Distinct()
            .OrderBy(category => category)
            .ToArrayAsync(cancellationToken);
    }

    private IQueryable<ProductProjection> QueryProducts(long? productId = null)
    {
        var principalImages = dbContext.ProductoImagenes
            .AsNoTracking()
            .Where(image => image.EsPrincipal);

        return from product in dbContext.Productos.AsNoTracking()
               join store in dbContext.Tiendas.AsNoTracking()
                   on product.IdTienda equals store.IdTienda
               join category in dbContext.Categorias.AsNoTracking()
                   on product.IdCategoria equals category.IdCategoria
               join image in principalImages
                   on product.IdProducto equals image.IdProducto into images
               from image in images.DefaultIfEmpty()
               where product.Estado == "DISPONIBLE"
                   && store.Estado == "ACTIVA"
                   && (productId == null || product.IdProducto == productId.Value)
               select new { Product = product, Store = store, Category = category, Image = image }
               into x
               select new ProductProjection(x.Product, x.Store, x.Category, x.Image);
    }

    private static Product ToDomain(ProductProjection record)
    {
        return new Product
        {
            Id = PgIdCodec.ProductIdToGuid(record.Product.IdProducto),
            VendorId = PgIdCodec.StoreIdToGuid(record.Store.IdTienda),
            VendorName = record.Store.NombreTienda,
            Name = record.Product.NombreProducto,
            Category = record.Category.NombreCategoria,
            Description = record.Product.Descripcion ?? "Producto artesanal local.",
            Price = record.Product.Precio,
            Currency = "BOB",
            SupportsLocalDelivery = true,
            Location = new GeoPoint((double)record.Store.Latitud, (double)record.Store.Longitud),
            ImageUrl = record.Image?.UrlImagen ?? "/productos/sin-imagen.svg",
            Tags = new[]
            {
                record.Category.NombreCategoria,
                record.Product.EsArtesanal ? "artesanal" : "local",
                record.Product.UnidadMedida ?? "unidad"
            }
        };
    }

    private sealed record ProductProjection(
        ProductoPgRegistro Product,
        TiendaPgRegistro Store,
        CategoriaPgRegistro Category,
        ProductoImagenPgRegistro? Image);
}
