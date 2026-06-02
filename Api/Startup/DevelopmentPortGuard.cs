using System.Net.NetworkInformation;

namespace Api.Startup;

public static class DevelopmentPortGuard
{
    private const int FrontendApiPort = 5169;

    public static bool ShouldSkipStartup(WebApplicationBuilder builder)
    {
        if (!builder.Environment.IsDevelopment() || !UsesFrontendApiPort(builder.Configuration))
        {
            return false;
        }

        if (!IsListening(FrontendApiPort))
        {
            return false;
        }

        Console.WriteLine(
            $"La API ya esta escuchando en http://localhost:{FrontendApiPort}. Cierra la instancia anterior antes de iniciar otra.");
        return true;
    }

    private static bool UsesFrontendApiPort(IConfiguration configuration)
    {
        var urls = configuration["urls"] ?? configuration["ASPNETCORE_URLS"] ?? string.Empty;
        return urls
            .Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Any(UsesFrontendApiPort);
    }

    private static bool UsesFrontendApiPort(string url)
    {
        return Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Port == FrontendApiPort;
    }

    private static bool IsListening(int port)
    {
        return IPGlobalProperties
            .GetIPGlobalProperties()
            .GetActiveTcpListeners()
            .Any(endpoint => endpoint.Port == port);
    }
}
