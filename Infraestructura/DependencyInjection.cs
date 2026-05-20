using Aplication.Contracts;
using Infraestructura.Options;
using Infraestructura.Persistence;
using Infraestructura.Repositories;
using Infraestructura.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infraestructura;

public static class DependencyInjection
{
    public static IServiceCollection AddMarketplaceInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<OpenStreetMapOptions>(configuration.GetSection(OpenStreetMapOptions.SectionName));
        services.Configure<LocalQrPaymentOptions>(configuration.GetSection(LocalQrPaymentOptions.SectionName));
        services.AddDbContext<MarketplaceDbContext>(options =>
        {
            options.UseSqlite(configuration.GetConnectionString("MarketplaceDb"));
        });
        services.AddScoped<IMarketplaceRepository, EfMarketplaceRepository>();
        services.AddScoped<IPaymentTransactionRepository, EfPaymentTransactionRepository>();
        services.AddHttpClient<IGeolocationService, NominatimGeolocationService>((provider, httpClient) =>
        {
            var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<OpenStreetMapOptions>>().Value;
            httpClient.DefaultRequestHeaders.UserAgent.ParseAdd(options.UserAgent);
        });
        services.AddScoped<ILocalPaymentGateway, SimulatedLocalQrPaymentGateway>();

        return services;
    }
}
