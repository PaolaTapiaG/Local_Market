using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Npgsql;

namespace Api.Tests;

public sealed class MarketplaceApiFactory : WebApplicationFactory<Program>
{
    private const string TestConnectionString =
        "Host=localhost;Port=5432;Database=marketplace_artesanias_test;Username=postgres;Password=123456";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        EnsureTestDatabaseExists();

        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration(configuration =>
        {
            configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:MarketplacePostgres"] = TestConnectionString,
                ["LocalQrPayment:ReceiptBaseUrl"] = "http://localhost/api/pagos/qr-local/comprobante"
            });
        });
    }

    private static void EnsureTestDatabaseExists()
    {
        const string maintenanceConnectionString =
            "Host=localhost;Port=5432;Database=postgres;Username=postgres;Password=123456";

        using var connection = new NpgsqlConnection(maintenanceConnectionString);
        connection.Open();

        using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT 1
            FROM pg_database
            WHERE datname = 'marketplace_artesanias_test';
            """;

        var exists = command.ExecuteScalar() is not null;
        if (exists)
        {
            return;
        }

        using var createCommand = connection.CreateCommand();
        createCommand.CommandText = "CREATE DATABASE marketplace_artesanias_test";
        createCommand.ExecuteNonQuery();
    }
}
