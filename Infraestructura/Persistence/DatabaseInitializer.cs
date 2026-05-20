using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Infraestructura.Persistence;

public static class DatabaseInitializer
{
    public static async Task InitializeMarketplaceDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MarketplaceDbContext>();

        if (await HasLegacySchemaAsync(dbContext))
        {
            await dbContext.Database.EnsureDeletedAsync();
        }

        await dbContext.Database.EnsureCreatedAsync();

        if (await dbContext.Usuarios.AnyAsync())
        {
            return;
        }

        await SeedUsersAsync(dbContext);
        await SeedCategoriesAsync(dbContext);
        await SeedArtisansAndProductsAsync(dbContext);
    }

    private static async Task<bool> HasLegacySchemaAsync(MarketplaceDbContext dbContext)
    {
        var connection = dbContext.Database.GetDbConnection();
        await connection.OpenAsync();

        try
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "select count(*) from sqlite_master where type='table' and name='Usuarios'";
            var result = await command.ExecuteScalarAsync();

            return Convert.ToInt32(result) == 0;
        }
        finally
        {
            await connection.CloseAsync();
        }
    }

    private static async Task SeedUsersAsync(MarketplaceDbContext dbContext)
    {
        dbContext.Usuarios.AddRange(
            new UsuarioRegistro
            {
                Id = Guid.Parse("7a5168e0-d670-42b1-ae4e-ff3b7c639c8c"),
                NombreCompleto = "Paola Andrea Tapia Gareca",
                Email = "paola.tapia@example.com",
                Telefono = "70000001",
                Rol = "Cliente"
            },
            new UsuarioRegistro
            {
                Id = Guid.Parse("3d5278f2-35a5-48a9-b334-e513054b2f59"),
                NombreCompleto = "Ana Quispe Mamani",
                Email = "ana.quispe@example.com",
                Telefono = "70000002",
                Rol = "Artesano"
            },
            new UsuarioRegistro
            {
                Id = Guid.Parse("272ee100-c7fa-4ba2-8849-6b40b0f3e2ac"),
                NombreCompleto = "Maria Gareca Lopez",
                Email = "maria.gareca@example.com",
                Telefono = "70000003",
                Rol = "Artesano"
            },
            new UsuarioRegistro
            {
                Id = Guid.Parse("85ad4df0-e9e7-4272-bc6f-5f375cd0b2db"),
                NombreCompleto = "Luis Vargas Condori",
                Email = "luis.vargas@example.com",
                Telefono = "70000004",
                Rol = "Artesano"
            });

        await dbContext.SaveChangesAsync();
    }

    private static async Task SeedCategoriesAsync(MarketplaceDbContext dbContext)
    {
        dbContext.Categorias.AddRange(
            new CategoriaRegistro
            {
                Id = Guid.Parse("4c2ffcc3-1735-448a-8b7b-d458ac847934"),
                Nombre = "Textiles"
            },
            new CategoriaRegistro
            {
                Id = Guid.Parse("ab5fc246-17d2-4825-907c-b0ff79fbf0b1"),
                Nombre = "Ceramica"
            },
            new CategoriaRegistro
            {
                Id = Guid.Parse("f8f450aa-a7e7-4378-9be8-b2dd043f09d1"),
                Nombre = "Alimentos"
            });

        await dbContext.SaveChangesAsync();
    }

    private static async Task SeedArtisansAndProductsAsync(MarketplaceDbContext dbContext)
    {
        dbContext.Artesanos.AddRange(
            new ArtesanoRegistro
            {
                Id = Guid.Parse("a9610d77-c538-4b54-a704-cd6d98764756"),
                UsuarioId = Guid.Parse("3d5278f2-35a5-48a9-b334-e513054b2f59"),
                NombreNegocio = "Tejidos Illimani",
                Especialidad = "Textiles de alpaca",
                Latitud = -21.5347,
                Longitud = -64.7290
            },
            new ArtesanoRegistro
            {
                Id = Guid.Parse("f17c7794-72fb-47c1-86b6-43fe4718dabc"),
                UsuarioId = Guid.Parse("272ee100-c7fa-4ba2-8849-6b40b0f3e2ac"),
                NombreNegocio = "Ceramica Valle de la Luna",
                Especialidad = "Ceramica pintada a mano",
                Latitud = -21.5310,
                Longitud = -64.7310
            },
            new ArtesanoRegistro
            {
                Id = Guid.Parse("d8900db8-ec3a-43a0-9500-1d917e82c4c3"),
                UsuarioId = Guid.Parse("85ad4df0-e9e7-4272-bc6f-5f375cd0b2db"),
                NombreNegocio = "Sabores del Altiplano",
                Especialidad = "Productos organicos",
                Latitud = -21.5380,
                Longitud = -64.7250
            });

        dbContext.Productos.AddRange(
            new ProductoRegistro
            {
                Id = Guid.Parse("90f7f0ce-6e9d-4c0f-9f67-c18cbf6a9a21"),
                ArtesanoId = Guid.Parse("a9610d77-c538-4b54-a704-cd6d98764756"),
                CategoriaId = Guid.Parse("4c2ffcc3-1735-448a-8b7b-d458ac847934"),
                Nombre = "Manta andina tejida a mano",
                Descripcion = "Manta artesanal de alpaca elaborada por artesanas locales de Tarija.",
                Precio = 180m,
                Stock = 12,
                ImagenUrl = "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80",
                Latitud = -21.5347,
                Longitud = -64.7290,
                Activo = true
            },
            new ProductoRegistro
            {
                Id = Guid.Parse("f791744d-2480-4a1f-b047-55be73a2f9e3"),
                ArtesanoId = Guid.Parse("f17c7794-72fb-47c1-86b6-43fe4718dabc"),
                CategoriaId = Guid.Parse("ab5fc246-17d2-4825-907c-b0ff79fbf0b1"),
                Nombre = "Juego de tazas de ceramica",
                Descripcion = "Set de cuatro tazas pintadas a mano con motivos bolivianos.",
                Precio = 95m,
                Stock = 20,
                ImagenUrl = "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?auto=format&fit=crop&w=900&q=80",
                Latitud = -21.5310,
                Longitud = -64.7310,
                Activo = true
            },
            new ProductoRegistro
            {
                Id = Guid.Parse("e8d257d2-6fd0-48be-afca-7665d6e8a5bf"),
                ArtesanoId = Guid.Parse("d8900db8-ec3a-43a0-9500-1d917e82c4c3"),
                CategoriaId = Guid.Parse("f8f450aa-a7e7-4378-9be8-b2dd043f09d1"),
                Nombre = "Miel organica de altura",
                Descripcion = "Miel natural producida por apicultores locales en la region altiplanica.",
                Precio = 48m,
                Stock = 35,
                ImagenUrl = "https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=80",
                Latitud = -21.5380,
                Longitud = -64.7250,
                Activo = true
            });

        await dbContext.SaveChangesAsync();
    }
}
