using Aplication;

namespace Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddMarketplaceApplication(this IServiceCollection services)
    {
        return services.AddApplicationServices();
    }
}
