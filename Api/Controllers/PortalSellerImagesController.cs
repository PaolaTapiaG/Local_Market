using Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

public sealed partial class PortalController
{
    [HttpPost("vendedor/productos/imagen")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<SubirImagenProductoVendedorResponse>> SubirImagenProductoVendedor(
        [FromServices] IProductImageUploadService imageUploadService,
        CancellationToken cancellationToken)
    {
        try
        {
            var archivo = await ReadUploadFileAsync(cancellationToken);
            var imageUrl = await imageUploadService.SaveAsync(archivo, cancellationToken);
            return Ok(new SubirImagenProductoVendedorResponse(imageUrl));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(exception.Message);
        }
    }

    [HttpPost("vendedor/qr-pago/imagen")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<SubirImagenProductoVendedorResponse>> SubirImagenQrPagoVendedor(
        [FromServices] IProductImageUploadService imageUploadService,
        CancellationToken cancellationToken)
    {
        try
        {
            var archivo = await ReadUploadFileAsync(cancellationToken);
            var imageUrl = await imageUploadService.SaveAsync(archivo, cancellationToken);
            return Ok(new SubirImagenProductoVendedorResponse(imageUrl));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(exception.Message);
        }
    }

    private async Task<IFormFile?> ReadUploadFileAsync(CancellationToken cancellationToken)
    {
        if (!Request.HasFormContentType)
        {
            return null;
        }

        var form = await Request.ReadFormAsync(cancellationToken);
        return form.Files.GetFile("archivo") ?? form.Files.FirstOrDefault();
    }
}
