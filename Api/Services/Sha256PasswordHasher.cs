using System.Security.Cryptography;
using System.Text;

namespace Api.Services;

public sealed class Sha256PasswordHasher : IPasswordHasher
{
    public string Hash(string password)
    {
        return HashWithSalt(password, CreateSalt());
    }

    public bool Verify(string password, string storedHash)
    {
        var parts = storedHash.Split(':');
        if (parts.Length != 2)
        {
            return VerifyLegacyHash(password, storedHash);
        }

        var actualHash = HashWithSalt(password, parts[0]).Split(':')[1];
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(parts[1]),
            Encoding.UTF8.GetBytes(actualHash));
    }

    private static string HashWithSalt(string password, string salt)
    {
        var bytes = Encoding.UTF8.GetBytes(password + salt);
        for (var round = 0; round < 10000; round++)
        {
            bytes = SHA256.HashData(bytes);
        }

        return $"{salt}:{Convert.ToHexString(bytes)}";
    }

    private static bool VerifyLegacyHash(string password, string storedHash)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return storedHash == Convert.ToHexString(bytes);
    }

    private static string CreateSalt()
    {
        return Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant();
    }
}
