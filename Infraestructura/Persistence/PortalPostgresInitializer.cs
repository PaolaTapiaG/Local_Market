using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Infraestructura.Persistence;

public static partial class PortalPostgresInitializer
{
    public static async Task InitializePortalPostgresAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MarketplacePgDbContext>();

        await dbContext.Database.EnsureCreatedAsync();
        await EnsurePortalSchemaAsync(dbContext);
        await NormalizePortalStatusesAsync(dbContext);
        await EnsureBaseRolesAsync(dbContext);
        await EnsureBasePaymentMethodsAsync(dbContext);
        await EnsureTarijaCatalogAsync(dbContext);
        await EnsureSingleAdministratorAsync(dbContext);
    }
}
