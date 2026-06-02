using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public static partial class PortalPostgresInitializer
{
    private static async Task EnsureTarijaCatalogAsync(MarketplacePgDbContext dbContext)
    {
        var customerRole = await dbContext.Roles.FirstAsync(role => role.NombreRol == "CLIENTE");
        var sellerRole = await dbContext.Roles.FirstAsync(role => role.NombreRol == "VENDEDOR");

        await EnsureSeedUserAsync(dbContext, customerRole, "Maria", "Fernandez", "maria.fdez@gmail.com", "70123456", "123456");

        var storeMap = new Dictionary<string, TiendaPgRegistro>();
        foreach (var store in SeedStores)
        {
            var user = await EnsureSeedUserAsync(dbContext, sellerRole, store.Name, null, store.Email, "70000000", "123456");
            storeMap[store.Name] = await EnsureSeedStoreAsync(dbContext, user.IdUsuario, store);
        }

        var categories = new Dictionary<string, CategoriaPgRegistro>();
        foreach (var categoryName in SeedCategories)
        {
            categories[categoryName] = await EnsureSeedCategoryAsync(dbContext, categoryName);
        }

        foreach (var product in SeedProducts)
        {
            await EnsureSeedProductAsync(dbContext, categories[product.Category], storeMap[product.Store], product);
        }
    }

    private static async Task<UsuarioPgRegistro> EnsureSeedUserAsync(
        MarketplacePgDbContext dbContext,
        RolPgRegistro role,
        string firstName,
        string? lastName,
        string email,
        string phone,
        string password)
    {
        var normalizedEmail = email.ToLowerInvariant();
        var user = await dbContext.Usuarios.FirstOrDefaultAsync(item => item.Email == normalizedEmail);
        if (user is null)
        {
            user = new UsuarioPgRegistro
            {
                Nombres = firstName,
                Apellidos = lastName,
                Email = normalizedEmail,
                Telefono = phone,
                FotoPerfilUrl = "/productos/sin-imagen.svg",
                PasswordHash = HashPassword(password),
                Estado = "ACTIVO",
                FechaRegistro = DateTime.UtcNow
            };
            dbContext.Usuarios.Add(user);
            await dbContext.SaveChangesAsync();
        }

        var hasRole = await dbContext.UsuarioRoles.AnyAsync(
            item => item.IdUsuario == user.IdUsuario && item.IdRol == role.IdRol);
        if (!hasRole)
        {
            dbContext.UsuarioRoles.Add(new UsuarioRolPgRegistro { IdUsuario = user.IdUsuario, IdRol = role.IdRol });
            await dbContext.SaveChangesAsync();
        }

        return user;
    }

    private static async Task<TiendaPgRegistro> EnsureSeedStoreAsync(
        MarketplacePgDbContext dbContext,
        long userId,
        SeedStore seed)
    {
        var store = await dbContext.Tiendas.FirstOrDefaultAsync(item => item.NombreTienda == seed.Name);
        if (store is null)
        {
            store = new TiendaPgRegistro
            {
                IdUsuario = userId,
                NombreTienda = seed.Name,
                TelefonoContacto = "70000000"
            };
            dbContext.Tiendas.Add(store);
        }

        store.Descripcion = seed.Description;
        store.DireccionTexto = $"Zona central, {seed.City}";
        store.Ciudad = seed.City;
        store.Departamento = seed.Department;
        store.Latitud = seed.Latitude;
        store.Longitud = seed.Longitude;
        store.Estado = "ACTIVA";
        await dbContext.SaveChangesAsync();
        return store;
    }

    private static async Task<CategoriaPgRegistro> EnsureSeedCategoryAsync(
        MarketplacePgDbContext dbContext,
        string name)
    {
        var category = await dbContext.Categorias.FirstOrDefaultAsync(item => item.NombreCategoria == name);
        if (category is null)
        {
            category = new CategoriaPgRegistro
            {
                NombreCategoria = name,
                Descripcion = $"Productos locales de {name.ToLowerInvariant()}"
            };
            dbContext.Categorias.Add(category);
        }

        category.Estado = "ACTIVA";
        await dbContext.SaveChangesAsync();
        return category;
    }

    private static async Task EnsureSeedProductAsync(
        MarketplacePgDbContext dbContext,
        CategoriaPgRegistro category,
        TiendaPgRegistro store,
        SeedProduct seed)
    {
        var product = await dbContext.Productos.FirstOrDefaultAsync(item => item.NombreProducto == seed.Name);
        if (product is null)
        {
            product = new ProductoPgRegistro
            {
                IdTienda = store.IdTienda,
                IdCategoria = category.IdCategoria,
                NombreProducto = seed.Name,
                UnidadMedida = "unidad",
                EsArtesanal = true
            };
            dbContext.Productos.Add(product);
            await dbContext.SaveChangesAsync();
        }

        product.Descripcion = seed.Description;
        product.Precio = seed.Price;
        product.Stock = seed.Stock;
        product.Estado = "DISPONIBLE";
        await dbContext.SaveChangesAsync();

        await EnsureSeedProductImageAsync(dbContext, product.IdProducto, seed.ImageUrl);
    }

    private static async Task EnsureSeedProductImageAsync(
        MarketplacePgDbContext dbContext,
        long productId,
        string imageUrl)
    {
        var image = await dbContext.ProductoImagenes.FirstOrDefaultAsync(item => item.IdProducto == productId && item.EsPrincipal);
        if (image is null)
        {
            dbContext.ProductoImagenes.Add(new ProductoImagenPgRegistro
            {
                IdProducto = productId,
                UrlImagen = imageUrl,
                EsPrincipal = true
            });
            await dbContext.SaveChangesAsync();
            return;
        }

        if (image.UrlImagen != "/productos/sin-imagen.svg")
        {
            return;
        }

        image.UrlImagen = imageUrl;
        await dbContext.SaveChangesAsync();
    }

    private static readonly string[] SeedCategories =
    {
        "Artesanias", "Textiles", "Ceramica", "Joyeria", "Alimentos", "Decoracion"
    };

    private static readonly SeedStore[] SeedStores =
    {
        new("artesanias.sanroque@marketplace.local", "Artesanias San Roque", "Ceramica y recuerdos hechos por artesanos tarijenos.", "Tarija", "Tarija", -21.5330m, -64.7310m),
        new("tejidos.tablada@marketplace.local", "Tejidos La Tablada", "Textiles tejidos en telar por productoras locales.", "Tarija", "Tarija", -21.5280m, -64.7360m),
        new("joyeria.chura@marketplace.local", "Joyeria Chura Tarija", "Joyeria artesanal con piedras y plata regional.", "Tarija", "Tarija", -21.5440m, -64.7220m),
        new("manos.valle@marketplace.local", "Manos del Valle Tarijeno", "Cesteria y decoracion natural del valle central.", "Tarija", "Tarija", -21.5355m, -64.7296m),
        new("apicola.sanmiguel@marketplace.local", "Apicola San Miguel Tarija", "Miel pura de productores locales.", "Tarija", "Tarija", -21.5200m, -64.7150m),
        new("bodega.artesanal@marketplace.local", "Sabores del Mercado Campesino", "Alimentos locales y productos regionales.", "Tarija", "Tarija", -21.5480m, -64.7420m)
    };

    private static readonly SeedProduct[] SeedProducts =
    {
        new("Tazon de ceramica chapaca", "Pieza de ceramica con motivos tarijenos pintados a mano.", 85m, 14, "Ceramica", "Artesanias San Roque", "/productos/tazas-ceramica.svg"),
        new("Cojin tejido de La Tablada", "Cojin decorativo tejido en telar tradicional.", 120m, 10, "Textiles", "Tejidos La Tablada", "/productos/manta-andina.svg"),
        new("Collar artesanal de plata", "Collar hecho a mano con acabado regional.", 180m, 8, "Joyeria", "Joyeria Chura Tarija", "/productos/manta-andina.svg"),
        new("Canasta de mimbre del valle", "Canasta tejida con fibras naturales.", 75m, 18, "Decoracion", "Manos del Valle Tarijeno", "/productos/tazas-ceramica.svg"),
        new("Miel de abeja San Miguel", "Miel natural producida por apicultores locales.", 45m, 25, "Alimentos", "Apicola San Miguel Tarija", "/productos/miel-organica.svg"),
        new("Rosquetes artesanales", "Producto tradicional tarijeno para acompanhar cafe o mate.", 30m, 30, "Alimentos", "Sabores del Mercado Campesino", "/productos/miel-organica.svg"),
        new("Manta tejida artesanal", "Manta suave tejida por productoras locales.", 220m, 7, "Textiles", "Tejidos La Tablada", "/productos/manta-andina.svg"),
        new("Jarron decorativo chapaco", "Jarron de barro con acabado artesanal.", 120m, 9, "Ceramica", "Artesanias San Roque", "/productos/tazas-ceramica.svg"),
        new("Maceta de barro pintada", "Maceta decorativa para plantas de interior.", 65m, 16, "Decoracion", "Manos del Valle Tarijeno", "/productos/miel-organica.svg")
    };

    private sealed record SeedStore(string Email, string Name, string Description, string City, string Department, decimal Latitude, decimal Longitude);

    private sealed record SeedProduct(string Name, string Description, decimal Price, int Stock, string Category, string Store, string ImageUrl);
}
