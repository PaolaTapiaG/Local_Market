using Api.Mappers;
using Aplication;
using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static Aplication.DomainConstants;

namespace Api.Controllers;

[ApiController]
[Route("api/admin")]
public sealed class AdminDataController(
    MarketplacePgDbContext dbContext,
    IProductPublicationService productPublicationService,
    IWebHostEnvironment environment) : ControllerBase
{
    [HttpGet("productos")]
    public async Task<ActionResult<IReadOnlyCollection<ProductoAdminResponse>>> ObtenerProductos(CancellationToken cancellationToken)
    {
        var products = await (
            from product in dbContext.Productos.AsNoTracking()
            join store in dbContext.Tiendas.AsNoTracking()
                on product.IdTienda equals store.IdTienda
            join category in dbContext.Categorias.AsNoTracking()
                on product.IdCategoria equals category.IdCategoria
            join image in dbContext.ProductoImagenes.AsNoTracking().Where(item => item.EsPrincipal)
                on product.IdProducto equals image.IdProducto into images
            from image in images.DefaultIfEmpty()
            orderby product.NombreProducto
            select new ProductoAdminResponse(
                product.IdProducto,
                product.NombreProducto,
                category.NombreCategoria,
                store.NombreTienda,
                product.Precio,
                product.Stock,
                image == null ? DefaultTextValues.NoImagePath : image.UrlImagen,
                store.Latitud,
                store.Longitud,
                product.Estado))
            .ToArrayAsync(cancellationToken);

        return Ok(products);
    }

    [HttpPost("productos")]
    public async Task<ActionResult<ProductoAdminResponse>> CrearProducto(
        [FromBody] CrearProductoAdminRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await productPublicationService.PublishAsync(
                ProductPublicationRequestMapper.FromAdminRequest(request),
                cancellationToken);

            return CreatedAtAction(
                nameof(ObtenerProductos),
                new ProductoAdminResponse(
                    result.ProductId,
                    result.ProductName,
                    result.CategoryName,
                    result.StoreName,
                    result.Price,
                    result.Stock,
                    result.ImageUrl,
                    result.Latitude,
                    result.Longitude,
                    result.Status));
        }
        catch (ProductPublicationValidationException exception)
        {
            return BadRequest(string.Join(" ", exception.Errors));
        }
    }

    [HttpPost("imagenes-producto")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<SubirImagenProductoResponse>> SubirImagenProducto(
        IFormFile imagen,
        CancellationToken cancellationToken)
    {
        if (imagen.Length == 0)
        {
            return BadRequest("La imagen esta vacia.");
        }

        var extension = Path.GetExtension(imagen.FileName).ToLowerInvariant();
        var allowedExtensions = new HashSet<string> { ".jpg", ".jpeg", ".png", ".webp", ".svg" };
        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest("Formato no permitido. Usa jpg, jpeg, png, webp o svg.");
        }

        var publicProductsPath = GetFrontendProductsPath();
        Directory.CreateDirectory(publicProductsPath);

        var safeName = $"{Path.GetFileNameWithoutExtension(imagen.FileName).Replace(' ', '-').ToLowerInvariant()}-{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(publicProductsPath, safeName);

        await using var stream = System.IO.File.Create(fullPath);
        await imagen.CopyToAsync(stream, cancellationToken);

        return Ok(new SubirImagenProductoResponse($"/productos/{safeName}"));
    }

    [HttpPut("productos/{id:long}/imagen")]
    public async Task<ActionResult<ProductoAdminResponse>> CambiarImagenProducto(
        long id,
        [FromBody] CambiarImagenProductoRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.ImagenUrl))
        {
            return BadRequest("La ruta de la imagen es obligatoria.");
        }

        var product = await dbContext.Productos.FirstOrDefaultAsync(item => item.IdProducto == id, cancellationToken);
        if (product is null)
        {
            return NotFound("No se encontro el producto.");
        }

        var image = await dbContext.ProductoImagenes.FirstOrDefaultAsync(
            item => item.IdProducto == id && item.EsPrincipal,
            cancellationToken);
        if (image is null)
        {
            image = new ProductoImagenPgRegistro
            {
                IdProducto = id,
                EsPrincipal = true
            };
            dbContext.ProductoImagenes.Add(image);
        }

        image.UrlImagen = request.ImagenUrl.Trim();
        await dbContext.SaveChangesAsync(cancellationToken);

        var store = await dbContext.Tiendas.AsNoTracking().FirstAsync(item => item.IdTienda == product.IdTienda, cancellationToken);
        var category = await dbContext.Categorias.AsNoTracking().FirstAsync(item => item.IdCategoria == product.IdCategoria, cancellationToken);

        return Ok(new ProductoAdminResponse(
            product.IdProducto,
            product.NombreProducto,
            category.NombreCategoria,
            store.NombreTienda,
            product.Precio,
            product.Stock,
            image.UrlImagen,
            store.Latitud,
            store.Longitud,
            product.Estado));
    }

    private string GetFrontendProductsPath()
    {
        var solutionRoot = Directory.GetParent(environment.ContentRootPath)?.FullName
            ?? environment.ContentRootPath;

        return Path.Combine(solutionRoot, "frontend", "public", "productos");
    }
}

public sealed record CrearProductoAdminRequest(
    string Nombre,
    string Descripcion,
    decimal Precio,
    int Stock,
    string Categoria,
    string NombreNegocioArtesano,
    string EspecialidadArtesano,
    string ImagenUrl,
    decimal Latitud,
    decimal Longitud);

public sealed record ProductoAdminResponse(
    long Id,
    string Nombre,
    string Categoria,
    string NombreNegocioArtesano,
    decimal Precio,
    int Stock,
    string ImagenUrl,
    decimal Latitud,
    decimal Longitud,
    string Estado);

public sealed record SubirImagenProductoResponse(string ImagenUrl);

public sealed record CambiarImagenProductoRequest(string ImagenUrl);
