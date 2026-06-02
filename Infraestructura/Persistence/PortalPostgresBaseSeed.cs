using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public static partial class PortalPostgresInitializer
{
    private static async Task EnsureBaseRolesAsync(MarketplacePgDbContext dbContext)
    {
        var roleNames = await dbContext.Roles.Select(role => role.NombreRol).ToArrayAsync();
        var missingRoles = new[]
            {
                new RolPgRegistro { NombreRol = "CLIENTE", Descripcion = "Usuario que compra productos" },
                new RolPgRegistro { NombreRol = "VENDEDOR", Descripcion = "Usuario que publica y vende productos" },
                new RolPgRegistro { NombreRol = "ADMINISTRADOR", Descripcion = "Usuario encargado de administrar el sistema" }
            }
            .Where(role => !roleNames.Contains(role.NombreRol))
            .ToArray();

        if (missingRoles.Length == 0)
        {
            return;
        }

        dbContext.Roles.AddRange(missingRoles);
        await dbContext.SaveChangesAsync();
    }

    private static async Task EnsureBasePaymentMethodsAsync(MarketplacePgDbContext dbContext)
    {
        var methodNames = await dbContext.MetodosPago.Select(method => method.NombreMetodo).ToArrayAsync();
        var missingMethods = new[]
            {
                new MetodoPagoPgRegistro
                {
                    NombreMetodo = "QR LOCAL",
                    Descripcion = "Pago local mediante codigo QR para compradores en Tarija.",
                    Estado = "ACTIVO"
                },
                new MetodoPagoPgRegistro
                {
                    NombreMetodo = "EFECTIVO CONTRA ENTREGA",
                    Descripcion = "Pago en efectivo al recoger o recibir el producto.",
                    Estado = "ACTIVO"
                }
            }
            .Where(method => !methodNames.Contains(method.NombreMetodo))
            .ToArray();

        if (missingMethods.Length == 0)
        {
            return;
        }

        dbContext.MetodosPago.AddRange(missingMethods);
        await dbContext.SaveChangesAsync();
    }

    private static async Task EnsureSingleAdministratorAsync(MarketplacePgDbContext dbContext)
    {
        var adminRole = await dbContext.Roles.FirstAsync(role => role.NombreRol == "ADMINISTRADOR");
        var hasAdmin = await dbContext.UsuarioRoles.AnyAsync(item => item.IdRol == adminRole.IdRol);
        if (hasAdmin)
        {
            return;
        }

        var admin = new UsuarioPgRegistro
        {
            Nombres = "Administrador",
            Apellidos = "Principal",
            Email = "admin@marketplace.local",
            Telefono = "70000000",
            FotoPerfilUrl = "/productos/sin-imagen.svg",
            PasswordHash = HashPassword("123456"),
            Estado = "ACTIVO",
            FechaRegistro = DateTime.UtcNow
        };

        dbContext.Usuarios.Add(admin);
        await dbContext.SaveChangesAsync();

        dbContext.UsuarioRoles.Add(new UsuarioRolPgRegistro
        {
            IdUsuario = admin.IdUsuario,
            IdRol = adminRole.IdRol
        });
        await dbContext.SaveChangesAsync();
    }

    private static string HashPassword(string password)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes);
    }
}
