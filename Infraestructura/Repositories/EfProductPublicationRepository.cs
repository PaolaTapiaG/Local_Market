using Aplication.Contracts;
using Aplication.DTOs;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Repositories;

public sealed class EfProductPublicationRepository(MarketplacePgDbContext dbContext) : IProductPublicationRepository
{
    public async Task<ProductPublicationResult> PublishAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken)
    {
        var store = draft.PublisherKind == ProductPublisherKind.Admin
            ? await GetOrCreateAdminStoreAsync(draft, cancellationToken)
            : await GetOrCreateSellerStoreAsync(draft, cancellationToken);
        var category = await GetOrCreateCategoryAsync(draft, cancellationToken);
        var imageUrl = NormalizeImageUrl(draft.ImageUrl);

        var product = new ProductoPgRegistro
        {
            IdTienda = store.IdTienda,
            IdCategoria = category.IdCategoria,
            NombreProducto = draft.Name.Trim(),
            Descripcion = string.IsNullOrWhiteSpace(draft.Description) ? null : draft.Description.Trim(),
            Precio = draft.Price,
            Stock = draft.Stock,
            UnidadMedida = ProductPublicationDefaults.TextOrDefault(draft.Unit, ProductPublicationDefaults.DefaultUnit),
            EsArtesanal = true,
            Estado = draft.Stock > 0 ? "DISPONIBLE" : "AGOTADO"
        };

        dbContext.Productos.Add(product);
        await dbContext.SaveChangesAsync(cancellationToken);

        dbContext.ProductoImagenes.Add(new ProductoImagenPgRegistro
        {
            IdProducto = product.IdProducto,
            UrlImagen = imageUrl,
            EsPrincipal = true
        });
        await dbContext.SaveChangesAsync(cancellationToken);

        return new ProductPublicationResult
        {
            ProductId = product.IdProducto,
            StoreId = store.IdTienda,
            CategoryId = category.IdCategoria,
            ImageUrl = imageUrl,
            ProductName = product.NombreProducto,
            CategoryName = category.NombreCategoria,
            StoreName = store.NombreTienda,
            Price = product.Precio,
            Stock = product.Stock,
            Latitude = store.Latitud,
            Longitude = store.Longitud,
            Status = product.Estado
        };
    }

    private async Task<TiendaPgRegistro> GetOrCreateSellerStoreAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken)
    {
        if (draft.StoreId is not null)
        {
            var storeById = await dbContext.Tiendas.FirstOrDefaultAsync(
                item => item.IdTienda == draft.StoreId.Value,
                cancellationToken);
            if (storeById is not null)
            {
                return storeById;
            }
        }

        var userId = draft.SellerUserId!.Value;
        var existingStore = await dbContext.Tiendas.FirstOrDefaultAsync(
            item => item.IdUsuario == userId,
            cancellationToken);
        if (existingStore is not null)
        {
            return existingStore;
        }

        var store = new TiendaPgRegistro
        {
            IdUsuario = userId,
            NombreTienda = draft.SellerHasStore
                ? ProductPublicationDefaults.TextOrDefault(draft.StoreName, ProductPublicationDefaults.DefaultSellerStoreName)
                : ProductPublicationDefaults.DefaultIndependentSellerName,
            Descripcion = BuildStoreDescription(draft),
            TelefonoContacto = null,
            DireccionTexto = ProductPublicationDefaults.TextOrDefault(draft.Address, ProductPublicationDefaults.DefaultAddress),
            Ciudad = ProductPublicationDefaults.TextOrDefault(draft.City, ProductPublicationDefaults.DefaultCity),
            Departamento = ProductPublicationDefaults.TextOrDefault(draft.Department, ProductPublicationDefaults.DefaultDepartment),
            Latitud = draft.Latitude ?? ProductPublicationDefaults.DefaultLatitude,
            Longitud = draft.Longitude ?? ProductPublicationDefaults.DefaultLongitude,
            Estado = "ACTIVA"
        };

        dbContext.Tiendas.Add(store);
        await dbContext.SaveChangesAsync(cancellationToken);
        return store;
    }

    private async Task<TiendaPgRegistro> GetOrCreateAdminStoreAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken)
    {
        var businessName = ProductPublicationDefaults.TextOrDefault(draft.StoreName, "Artesano local");
        var existingStore = await dbContext.Tiendas
            .FirstOrDefaultAsync(item => item.NombreTienda == businessName, cancellationToken);
        if (existingStore is not null)
        {
            return existingStore;
        }

        var user = new UsuarioPgRegistro
        {
            Nombres = businessName,
            Apellidos = null,
            Email = $"{Guid.NewGuid():N}@marketplace.local",
            Telefono = "70000000",
            PasswordHash = string.Empty,
            Estado = "ACTIVO",
            FechaRegistro = DateTime.UtcNow
        };
        dbContext.Usuarios.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        var sellerRole = await dbContext.Roles.FirstOrDefaultAsync(
            item => item.NombreRol == "VENDEDOR",
            cancellationToken);
        if (sellerRole is not null)
        {
            dbContext.UsuarioRoles.Add(new UsuarioRolPgRegistro
            {
                IdUsuario = user.IdUsuario,
                IdRol = sellerRole.IdRol
            });
        }

        var store = new TiendaPgRegistro
        {
            IdUsuario = user.IdUsuario,
            NombreTienda = businessName,
            Descripcion = ProductPublicationDefaults.TextOrDefault(draft.StoreDescription, ProductPublicationDefaults.LocalProductDescription),
            TelefonoContacto = user.Telefono,
            DireccionTexto = ProductPublicationDefaults.TextOrDefault(draft.Address, ProductPublicationDefaults.DefaultAddress),
            Ciudad = ProductPublicationDefaults.TextOrDefault(draft.City, ProductPublicationDefaults.DefaultCity),
            Departamento = ProductPublicationDefaults.TextOrDefault(draft.Department, ProductPublicationDefaults.DefaultDepartment),
            Latitud = draft.Latitude ?? ProductPublicationDefaults.DefaultLatitude,
            Longitud = draft.Longitude ?? ProductPublicationDefaults.DefaultLongitude,
            Estado = "ACTIVA"
        };
        dbContext.Tiendas.Add(store);
        await dbContext.SaveChangesAsync(cancellationToken);

        return store;
    }

    private async Task<CategoriaPgRegistro> GetOrCreateCategoryAsync(
        ProductPublicationDraft draft,
        CancellationToken cancellationToken)
    {
        var normalizedName = ProductPublicationDefaults.TextOrDefault(draft.Category, ProductPublicationDefaults.DefaultCategory);
        var category = await dbContext.Categorias.FirstOrDefaultAsync(
            item => item.NombreCategoria == normalizedName,
            cancellationToken);
        if (category is not null)
        {
            return category;
        }

        var source = draft.PublisherKind == ProductPublisherKind.Admin
            ? "administracion"
            : "dashboard vendedor";
        category = new CategoriaPgRegistro
        {
            NombreCategoria = normalizedName,
            Descripcion = $"Categoria creada desde {source}: {normalizedName}",
            Estado = "ACTIVA"
        };

        dbContext.Categorias.Add(category);
        await dbContext.SaveChangesAsync(cancellationToken);
        return category;
    }

    private static string BuildStoreDescription(ProductPublicationDraft draft)
    {
        if (!draft.SellerHasStore)
        {
            return ProductPublicationDefaults.LocalSellerDescription;
        }

        return ProductPublicationDefaults.TextOrDefault(draft.StoreDescription, ProductPublicationDefaults.LocalStoreDescription);
    }

    private static string NormalizeImageUrl(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl) || imageUrl.TrimStart().StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
        {
            return ProductPublicationDefaults.DefaultImageUrl;
        }

        return imageUrl.Trim();
    }
}
