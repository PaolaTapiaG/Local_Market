using Aplication;
using Api.Services;

namespace Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddMarketplaceApplication(this IServiceCollection services)
    {
        services.AddHttpContextAccessor();
        services.AddSingleton<IPasswordHasher, Sha256PasswordHasher>();
        services.AddScoped<IReceiptUrlBuilder, HttpReceiptUrlBuilder>();
        services.AddSingleton<IPaymentDocumentRenderer, PaymentDocumentRenderer>();
        services.AddScoped<IProductImageUploadService, ProductImageUploadService>();
        services.AddScoped<IImageStorageService, ImageStorageService>();
        services.AddSingleton<ISellerOrderStatusWorkflow, SellerOrderStatusWorkflow>();
        services.AddScoped<PortalCheckoutService>();

        return services.AddApplicationServices();
    }
}
