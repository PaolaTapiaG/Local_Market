// BAD SMELL: Long Method / demasiadas responsabilidades.
// Un unico metodo crea esquema, roles, metodos de pago, catalogo,
// tiendas, productos, administrador y normalizacion.

namespace EvidenciasBadSmells.Antes;

public sealed class PortalPostgresInitializer
{
    public async Task InitializePortalPostgresAsync()
    {
        await EnsureCreatedAsync();
        await ExecuteSqlRawAsync("CREATE TABLE usuarios (...); CREATE TABLE productos (...);");
        await SeedRolesAsync();
        await SeedBasePaymentMethodsAsync();
        await SeedTarijaCatalogAsync();
        await SeedDefaultStoresAsync();
        await SeedProductsAsync();
        await SeedAdminAsync();
        await NormalizeStatusesAsync();
    }

    private Task EnsureCreatedAsync() => Task.CompletedTask;
    private Task ExecuteSqlRawAsync(string sql) => Task.CompletedTask;
    private Task SeedRolesAsync() => Task.CompletedTask;
    private Task SeedBasePaymentMethodsAsync() => Task.CompletedTask;
    private Task SeedTarijaCatalogAsync() => Task.CompletedTask;
    private Task SeedDefaultStoresAsync() => Task.CompletedTask;
    private Task SeedProductsAsync() => Task.CompletedTask;
    private Task SeedAdminAsync() => Task.CompletedTask;
    private Task NormalizeStatusesAsync() => Task.CompletedTask;
}
