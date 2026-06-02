using Api.Extensions;
using Api.Middleware;
using Api.Startup;
using Infraestructura;
using Infraestructura.Persistence;

var builder = WebApplication.CreateBuilder(args);

// TEMPORALMENTE COMENTADO PARA PROBAR
// if (DevelopmentPortGuard.ShouldSkipStartup(builder))
// {
//     return;
// }

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddMarketplaceApplication();
builder.Services.AddMarketplaceInfrastructure(builder.Configuration);

builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5174",
                "http://127.0.0.1:5174",
                "http://localhost:5175",
                "http://127.0.0.1:5175",
                "http://localhost:4173",
                "http://127.0.0.1:4173",
                "https://local-market-neon.vercel.app")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseStaticFiles();
app.UseMiddleware<ApiExceptionMiddleware>();
app.UseCors("frontend");
app.UseAuthorization();
app.MapControllers();

await app.Services.InitializePortalPostgresAsync();

app.Run();

public partial class Program
{
}