namespace Api.Services;

public interface IProductImageUploadService
{
    Task<string> SaveAsync(IFormFile? file, CancellationToken cancellationToken);
}

public sealed class ProductImageUploadService(IWebHostEnvironment environment) : IProductImageUploadService
{
    private const long MaxBytes = 5 * 1024 * 1024;
    private static readonly byte[] PngSignature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    public async Task<string> SaveAsync(IFormFile? file, CancellationToken cancellationToken)
    {
        var extension = await ResolveExtensionAsync(file, cancellationToken);
        var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmssfff}-{Guid.NewGuid():N}{extension}";
        var uploadDirectory = GetUploadDirectories()[0];
        Directory.CreateDirectory(uploadDirectory);

        var destination = Path.Combine(uploadDirectory, fileName);
        await using (var stream = new FileStream(destination, FileMode.CreateNew, FileAccess.Write, FileShare.None))
        {
            await file!.CopyToAsync(stream, cancellationToken);
            await stream.FlushAsync(cancellationToken);
        }

        CopyToBuiltFrontend(destination, fileName);

        return $"/productos/uploads/{fileName}";
    }

    private static async Task<string> ResolveExtensionAsync(IFormFile? file, CancellationToken cancellationToken)
    {
        Validate(file);

        var extension = DetectExtension(await ReadHeaderAsync(file!, cancellationToken));
        if (extension is not null)
        {
            return extension;
        }

        throw new InvalidOperationException("Formato de imagen no permitido o archivo incompleto. Usa PNG, JPG, WEBP o SVG.");
    }

    private static void Validate(IFormFile? file)
    {
        if (file is null)
        {
            throw new InvalidOperationException("Selecciona una imagen antes de subirla.");
        }

        if (file.Length <= 0)
        {
            throw new InvalidOperationException("Selecciona una imagen valida.");
        }

        if (file.Length > MaxBytes)
        {
            throw new InvalidOperationException("La imagen no debe superar 5 MB.");
        }
    }

    private static async Task<byte[]> ReadHeaderAsync(IFormFile file, CancellationToken cancellationToken)
    {
        var buffer = new byte[Math.Min(file.Length, 512)];
        await using var stream = file.OpenReadStream();
        var read = await stream.ReadAsync(buffer, cancellationToken);
        return buffer[..read];
    }

    private static string? DetectExtension(byte[] header)
    {
        if (IsPng(header))
        {
            return ".png";
        }

        if (header is [0xFF, 0xD8, 0xFF, ..])
        {
            return ".jpg";
        }

        if (header.Length >= 12 &&
            header.AsSpan(0, 4).SequenceEqual("RIFF"u8) &&
            header.AsSpan(8, 4).SequenceEqual("WEBP"u8))
        {
            return ".webp";
        }

        var text = System.Text.Encoding.UTF8.GetString(header).TrimStart();
        return text.StartsWith("<svg", StringComparison.OrdinalIgnoreCase)
            || text.StartsWith("<?xml", StringComparison.OrdinalIgnoreCase) && text.Contains("<svg", StringComparison.OrdinalIgnoreCase)
            ? ".svg"
            : null;
    }

    private static bool IsPng(byte[] header)
    {
        return header.Length >= 24
            && header.AsSpan(0, PngSignature.Length).SequenceEqual(PngSignature)
            && header.AsSpan(12, 4).SequenceEqual("IHDR"u8);
    }

    private void CopyToBuiltFrontend(string source, string fileName)
    {
        foreach (var directory in GetUploadDirectories().Skip(1))
        {
            if (!Directory.Exists(Path.GetDirectoryName(directory)))
            {
                continue;
            }

            Directory.CreateDirectory(directory);
            File.Copy(source, Path.Combine(directory, fileName), overwrite: true);
        }
    }

    private string[] GetUploadDirectories()
    {
        var solutionRoot = Directory.GetParent(environment.ContentRootPath)?.FullName
            ?? environment.ContentRootPath;

        return
        [
            Path.Combine(solutionRoot, "frontend", "public", "productos", "uploads"),
            Path.Combine(solutionRoot, "frontend", "dist", "productos", "uploads")
        ];
    }
}
