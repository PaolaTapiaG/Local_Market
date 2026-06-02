using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace Api.Services;

public interface IImageStorageService
{
    Task<string> SaveImageAsync(IFormFile file, string subfolder, CancellationToken cancellationToken);
    bool ValidateImage(IFormFile file, out string errorMessage);
}

public sealed class ImageStorageService : IImageStorageService
{
    private readonly IWebHostEnvironment _env;
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp", ".svg" };
    private const long MaxFileSize = 5 * 1024 * 1024; // 5 MB

    public ImageStorageService(IWebHostEnvironment env)
    {
        _env = env ?? throw new ArgumentNullException(nameof(env));
    }

    public bool ValidateImage(IFormFile file, out string errorMessage)
    {
        errorMessage = string.Empty;

        if (file is null)
        {
            errorMessage = "El archivo es requerido.";
            return false;
        }

        if (file.Length <= 0 || file.Length > MaxFileSize)
        {
            errorMessage = $"El archivo excede el tamaño máximo permitido ({MaxFileSize / (1024 * 1024)} MB).";
            return false;
        }

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
        {
            errorMessage = "Tipo de archivo no permitido. Solo imágenes (jpg, png, webp, svg).";
            return false;
        }

        return true;
    }

    public async Task<string> SaveImageAsync(IFormFile file, string subfolder, CancellationToken cancellationToken)
    {
        if (!ValidateImage(file, out var error))
            throw new InvalidOperationException(error);

        // Create directory structure: wwwroot/uploads/{subfolder}/
        var uploadsFolder = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", subfolder ?? "");
        Directory.CreateDirectory(uploadsFolder);

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}_{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        try
        {
            await using (var stream = System.IO.File.Create(filePath))
            {
                await file.CopyToAsync(stream, cancellationToken);
            }
            // Return relative URL to the image: /uploads/{subfolder}/{fileName}
            var relativePath = $"/uploads/{subfolder}/{fileName}".TrimEnd('/');
            return relativePath;
        }
        catch (Exception ex)
        {
            // Log error but don't crash
            Console.Error.WriteLine($"Error guardando imagen: {ex.Message}");
            // Clean up partial file if it exists
            if (System.IO.File.Exists(filePath))
                try { System.IO.File.Delete(filePath); } catch { }
            throw new InvalidOperationException("Error al guardar la imagen.", ex);
        }
    }
}
