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
        services.AddSingleton<IProductPublicationValidator>(_ => ProductPublicationValidator.CreateDefault());
        services.AddScoped<IProductPublicationService, ProductPublicationService>();
        services.AddSingleton<IQrGenerationService, LocalQrImageService>();
        services.AddSingleton<IDeliveryCostCalculator, DeliveryCostCalculator>();
        services.AddSingleton<IPaymentReferenceBuilder, PaymentReferenceBuilder>();
        services.AddSingleton<IDeliveryTypeNormalizer, DeliveryTypeNormalizer>();

        return services;
    }
}
