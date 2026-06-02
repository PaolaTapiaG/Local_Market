using Api.Services;
using Aplication.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Infraestructura.Persistence;

namespace Api.Controllers;

[ApiController]
[Route("api/pagos")]
public sealed class PaymentsController(
    IPaymentTransactionRepository paymentTransactionRepository,
    IPaymentDocumentRenderer documentRenderer,
    MarketplacePgDbContext dbContext,
    IImageStorageService imageStorageService) : ControllerBase
{
    [HttpGet("qr-local/comprobante")]
    public Task<IActionResult> ObtenerComprobanteQr(
        [FromQuery(Name = "referencia")] string? referencia,
        CancellationToken cancellationToken)
    {
        return RenderDocumentAsync(referencia, PaymentDocumentKind.Receipt, cancellationToken);
    }

    [HttpGet("qr-local/factura")]
    public Task<IActionResult> ObtenerFacturaQr(
        [FromQuery(Name = "referencia")] string? referencia,
        CancellationToken cancellationToken)
    {
        return RenderDocumentAsync(referencia, PaymentDocumentKind.Invoice, cancellationToken);
    }

    [HttpGet("qr-local/confirmacion")]
    public IActionResult ConfirmarPagoQr(
        [FromQuery(Name = "referencia")] string? referencia,
        [FromQuery(Name = "reference")] string? reference)
    {
        return Ok(new
        {
            proveedor = "QR local Tarija",
            estado = "confirmacion-local-recibida",
            referencia = referencia ?? reference
        });
    }

    private async Task<IActionResult> RenderDocumentAsync(
        string? referencia,
        PaymentDocumentKind kind,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(referencia))
        {
            return BadRequest("La referencia del pago es obligatoria.");
        }

        var transaction = await paymentTransactionRepository.GetByReferenceAsync(referencia, cancellationToken);
        if (transaction is null)
        {
            return NotFound("No se encontro un documento para la referencia indicada.");
        }

        return Content(documentRenderer.Render(transaction, kind), "text/html");
    }

    [HttpPost("qr-local/comprobante")]
    public async Task<IActionResult> SubirComprobanteQr(
        [FromQuery(Name = "referencia")] string? referencia,
        IFormFile? comprobante,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(referencia))
            return BadRequest(new { error = "La referencia del pago es obligatoria." });

        if (comprobante is null)
            return BadRequest(new { error = "El archivo comprobante es requerido." });

        if (!imageStorageService.ValidateImage(comprobante, out var validationError))
            return BadRequest(new { error = validationError });

        var pago = await dbContext.Pagos.FirstOrDefaultAsync(p => p.ReferenciaPago == referencia, cancellationToken);
        if (pago is null)
            return NotFound(new { error = "No se encontro un pago para la referencia indicada." });

        try
        {
            var urlComprobante = await imageStorageService.SaveImageAsync(comprobante, "uploads", cancellationToken);
            pago.UrlComprobante = urlComprobante;
            await dbContext.SaveChangesAsync(cancellationToken);
            return Ok(new { url = urlComprobante });
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
