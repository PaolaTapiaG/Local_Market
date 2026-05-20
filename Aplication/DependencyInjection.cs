using Aplication.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Aplication;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<DeliveryEstimatorService>();
        services.AddScoped<IMarketplaceDiscoveryService, MarketplaceDiscoveryService>();
        services.AddScoped<IGeolocationFacade>(provider => (MarketplaceDiscoveryService)provider.GetRequiredService<IMarketplaceDiscoveryService>());
        services.AddScoped<ICheckoutService, CheckoutService>();

        return services;
    }
}
