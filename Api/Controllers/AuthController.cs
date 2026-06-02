using Api.Services;
using Aplication;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed partial class AuthController(
    MarketplacePgDbContext dbContext,
    IPasswordHasher passwordHasher) : ControllerBase
{
    private static readonly string[] PublicRoles = [UserRoles.Customer, UserRoles.Seller];

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await dbContext.Usuarios.FirstOrDefaultAsync(
            item => item.Email.ToLower() == email,
            cancellationToken);

        if (user is null || !passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized("Correo o contrasena incorrectos.");
        }

        if (!string.Equals(user.Estado, UserStatuses.Active, StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest("El usuario no esta activo.");
        }

        var roles = await GetUserRolesAsync(user.IdUsuario, cancellationToken);
        var activeRole = SelectActiveRole(roles);
        if (activeRole is null)
        {
            return BadRequest("El usuario no tiene un rol asignado.");
        }

        return Ok(await CreateSessionResponseAsync(user, activeRole, roles, cancellationToken));
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(
        [FromBody] RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var requestedRole = NormalizeRole(request.Rol);
        if (!PublicRoles.Contains(requestedRole))
        {
            return BadRequest("Solo se permite registrarse como comprador o vendedor.");
        }

        if (string.IsNullOrWhiteSpace(request.Nombres) ||
            string.IsNullOrWhiteSpace(request.Apellidos) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Telefono) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("Nombre, apellidos, celular, correo y contrasena son obligatorios.");
        }

        var email = request.Email.Trim().ToLowerInvariant();
        var exists = await dbContext.Usuarios.AnyAsync(item => item.Email.ToLower() == email, cancellationToken);
        if (exists)
        {
            return BadRequest("Ya existe un usuario registrado con ese correo.");
        }

        var role = await dbContext.Roles.FirstOrDefaultAsync(item => item.NombreRol == requestedRole, cancellationToken);
        if (role is null)
        {
            return BadRequest("El rol solicitado no existe en PostgreSQL.");
        }

        var user = new UsuarioPgRegistro
        {
            Nombres = request.Nombres.Trim(),
            Apellidos = StringUtilities.EmptyToNull(request.Apellidos),
            Email = email,
            Telefono = StringUtilities.EmptyToNull(request.Telefono),
            FotoPerfilUrl = StringUtilities.EmptyToNull(request.FotoPerfilUrl),
            PasswordHash = passwordHasher.Hash(request.Password),
            Estado = UserStatuses.Active,
            FechaRegistro = DateTime.UtcNow
        };

        dbContext.Usuarios.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        dbContext.UsuarioRoles.Add(new UsuarioRolPgRegistro { IdUsuario = user.IdUsuario, IdRol = role.IdRol });
        if (requestedRole == UserRoles.Seller)
        {
            await CreateSellerStoreIfNeededAsync(user, request, cancellationToken);
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(await CreateSessionResponseAsync(user, requestedRole, [requestedRole], cancellationToken));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        [FromBody] LogoutRequest request,
        CancellationToken cancellationToken)
    {
        var session = await dbContext.SesionesUsuario.FirstOrDefaultAsync(
            item => item.TokenSesion == request.Token,
            cancellationToken);

        if (session is not null)
        {
            session.Estado = EntityStatuses.Closed;
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        return NoContent();
    }
}
