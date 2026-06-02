namespace Api.Controllers;

public sealed record LoginRequest(string Email, string Password);

public sealed record RegisterRequest(
    string Nombres,
    string? Apellidos,
    string Email,
    string? Telefono,
    string? FotoPerfilUrl,
    string Password,
    string Rol,
    bool VendedorConTienda,
    string? NombreTienda,
    string? DescripcionTienda,
    string? DireccionTexto,
    string? Ciudad,
    string? Departamento,
    decimal? Latitud,
    decimal? Longitud,
    string? HorariosEntrega,
    string? TiposPagoAceptados,
    bool EntregaDomicilio,
    bool RecojoEnTienda);

public sealed record LogoutRequest(string Token);

public sealed record AuthResponse(
    string Token,
    DateTime FechaExpiracion,
    AuthUserResponse Usuario);

public sealed record AuthUserResponse(
    long IdUsuario,
    string Nombres,
    string? Apellidos,
    string Email,
    string? Telefono,
    string? FotoPerfilUrl,
    string Estado,
    string RolActivo,
    IReadOnlyCollection<string> Roles);
