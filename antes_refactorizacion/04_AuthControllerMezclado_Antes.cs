// BAD SMELL: responsabilidades mezcladas.
// El controlador contiene endpoints, contratos, hashing,
// validacion, sesiones y reglas de seguridad.

using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;

namespace EvidenciasBadSmells.Antes;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    [HttpPost("login")]
    public IActionResult Login(LoginRequest request)
    {
        string hash = HashPassword(request.Password);
        bool passwordOk = VerifyPassword(request.Password, hash);

        if (!passwordOk) return Unauthorized();

        return Ok(new LoginResponse(1, request.Email, "CLIENTE"));
    }

    [HttpPost("register")]
    public IActionResult Register(RegisterRequest request)
    {
        string hash = HashPassword(request.Password);
        return Ok(new RegisterResponse(1, request.Email));
    }

    private static string HashPassword(string password)
    {
        byte[] bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes);
    }

    private static bool VerifyPassword(string password, string expectedHash)
    {
        return HashPassword(password) == expectedHash;
    }

    public sealed record LoginRequest(string Email, string Password);
    public sealed record RegisterRequest(string Nombre, string Email, string Password, string Rol);
    public sealed record LoginResponse(int IdUsuario, string Email, string Rol);
    public sealed record RegisterResponse(int IdUsuario, string Email);
}
