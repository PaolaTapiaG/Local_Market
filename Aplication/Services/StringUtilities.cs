namespace Aplication.Services;

public static class StringUtilities
{
    public static string? EmptyToNull(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    public static string EmptyToDefault(string? value, string defaultValue)
    {
        return string.IsNullOrWhiteSpace(value) ? defaultValue : value.Trim();
    }

    public static string NormalizeEmail(string email)
    {
        return email.Trim().ToLowerInvariant();
    }

    public static string NormalizeRole(string role)
    {
        return role.Trim().ToUpperInvariant();
    }

    public static string BuildDescription(IEnumerable<string?> parts, string separator = " | ")
    {
        return string.Join(separator, parts.Where(p => !string.IsNullOrWhiteSpace(p)));
    }
}
