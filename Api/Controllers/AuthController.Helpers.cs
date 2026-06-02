using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

public sealed partial class AuthController
{
    private async Task CreateSellerStoreIfNeededAsync(
        UsuarioPgRegistro user,
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        if (!request.VendedorConTienda)
        {
            return;
        }

        var alreadyHasStore = await dbContext.Tiendas.AnyAsync(item => item.IdUsuario == user.IdUsuario, cancellationToken);
        if (alreadyHasStore)
        {
            return;
        }

        dbContext.Tiendas.Add(new TiendaPgRegistro
        {
            IdUsuario = user.IdUsuario,
            NombreTienda = StringUtilities.EmptyToDefault(request.NombreTienda, $"Tienda de {user.Nombres}"),
            Descripcion = BuildStoreDescription(request),
            TelefonoContacto = user.Telefono,
            DireccionTexto = StringUtilities.EmptyToDefault(request.DireccionTexto, DefaultTextValues.UnregisteredZone),
            Ciudad = StringUtilities.EmptyToDefault(request.Ciudad, DefaultTextValues.DefaultCity),
            Departamento = StringUtilities.EmptyToDefault(request.Departamento, DefaultTextValues.DefaultDepartment),
            Latitud = request.Latitud ?? DefaultCoordinates.TarijaLatitude,
            Longitud = request.Longitud ?? DefaultCoordinates.TarijaLongitude,
            Estado = EntityStatuses.Active
        });
    }

    private async Task<AuthResponse> CreateSessionResponseAsync(
        UsuarioPgRegistro user,
        string activeRole,
        IReadOnlyCollection<string> roles,
        CancellationToken cancellationToken)
    {
        var expiresAt = DateTime.UtcNow.AddHours(8);
        var session = new SesionUsuarioPgRegistro
        {
            IdUsuario = user.IdUsuario,
            TokenSesion = CreateToken(),
            RolActivo = activeRole,
            FechaInicio = DateTime.UtcNow,
            FechaExpiracion = expiresAt,
            Estado = EntityStatuses.Active
        };

        dbContext.SesionesUsuario.Add(session);
        await dbContext.SaveChangesAsync(cancellationToken);

        return new AuthResponse(
            session.TokenSesion,
            expiresAt,
            new AuthUserResponse(
                user.IdUsuario,
                user.Nombres,
                user.Apellidos,
                user.Email,
                user.Telefono,
                user.FotoPerfilUrl,
                user.Estado,
                activeRole,
                roles));
    }

    private async Task<IReadOnlyCollection<string>> GetUserRolesAsync(long userId, CancellationToken cancellationToken)
    {
        return await dbContext.UsuarioRoles
            .Where(userRole => userRole.IdUsuario == userId)
            .Join(
                dbContext.Roles,
                userRole => userRole.IdRol,
                role => role.IdRol,
                (_, role) => role.NombreRol)
            .ToArrayAsync(cancellationToken);
    }

    private static string? SelectActiveRole(IReadOnlyCollection<string> roles)
    {
        if (roles.Contains(UserRoles.Administrator))
        {
            return UserRoles.Administrator;
        }

        if (roles.Contains(UserRoles.Seller))
        {
            return UserRoles.Seller;
        }

        return roles.Contains(UserRoles.Customer) ? UserRoles.Customer : null;
    }

    private static string NormalizeRole(string role)
    {
        var normalized = StringUtilities.NormalizeRole(role);
        return normalized switch
        {
            UserRoles.Buyer => UserRoles.Customer,
            UserRoles.Customer => UserRoles.Customer,
            UserRoles.Seller => UserRoles.Seller,
            _ => normalized
        };
    }

    private static string BuildStoreDescription(RegisterRequest request)
    {
        var parts = new[]
            {
                request.DescripcionTienda,
                request.HorariosEntrega is null ? null : $"Horarios: {request.HorariosEntrega}",
                request.TiposPagoAceptados is null ? null : $"Pagos: {request.TiposPagoAceptados}",
                request.EntregaDomicilio ? "Ofrece entrega a domicilio" : null,
                request.RecojoEnTienda ? "Permite recojo en tienda" : null
            }
            .Where(part => !string.IsNullOrWhiteSpace(part));

        return string.Join(" | ", parts);
    }

    private static string CreateToken()
    {
        return Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(48)).ToLowerInvariant();
    }
}
