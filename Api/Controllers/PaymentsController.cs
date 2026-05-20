using System.Net;
using Aplication.Contracts;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/pagos")]
public sealed class PaymentsController(IPaymentTransactionRepository paymentTransactionRepository) : ControllerBase
{
    [HttpGet("qr-bcb/comprobante")]
    [HttpGet("~/api/payments/qr-bcb/receipt")]
    public async Task<IActionResult> ObtenerComprobanteQr(
        [FromQuery(Name = "referencia")] string? referencia,
        [FromQuery(Name = "reference")] string? reference,
        CancellationToken cancellationToken)
    {
        var referenciaPago = referencia ?? reference;

        if (string.IsNullOrWhiteSpace(referenciaPago))
        {
            return BadRequest("La referencia del pago es obligatoria.");
        }

        var transaction = await paymentTransactionRepository.GetByReferenceAsync(referenciaPago, cancellationToken);
        if (transaction is null)
        {
            return NotFound("No se encontro un comprobante para la referencia indicada.");
        }

        var html = $$"""
        <!doctype html>
        <html lang="es">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Comprobante {{Encode(transaction.PaymentReference)}}</title>
            <style>
                body { margin: 0; font-family: Segoe UI, Arial, sans-serif; background: #f4f7f4; color: #17212f; }
                main { max-width: 760px; margin: 36px auto; background: white; border: 1px solid #d8e1dc; border-radius: 12px; padding: 28px; box-shadow: 0 18px 40px rgba(23, 33, 47, .08); }
                h1 { margin: 0 0 8px; font-size: 30px; }
                .muted { color: #5f6f7b; margin: 0 0 24px; }
                .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
                .line { border-bottom: 1px solid #edf1ef; padding: 12px 0; }
                .line span { display: block; color: #5f6f7b; font-size: 14px; }
                .line strong { display: block; margin-top: 4px; }
                .qr { display: block; width: 240px; max-width: 100%; margin: 24px auto 10px; border: 1px solid #d8e1dc; border-radius: 8px; padding: 10px; }
                .status { display: inline-block; background: #e7f6ef; color: #0f766e; border-radius: 999px; padding: 8px 12px; font-weight: 700; }
                button { margin-top: 18px; border: 0; border-radius: 8px; padding: 12px 16px; background: #0f766e; color: white; font: inherit; cursor: pointer; }
                @media (max-width: 680px) { main { margin: 0; border-radius: 0; } .grid { grid-template-columns: 1fr; } }
            </style>
        </head>
        <body>
            <main>
                <h1>Comprobante de pago local</h1>
                <p class="muted">Demostracion academica de QR BCB Bolivia simulado para marketplace artesanal.</p>
                <span class="status">{{Encode(transaction.Status)}}</span>
                <img class="qr" src="{{transaction.QrUrl}}" alt="QR de pago simulado">
                <section class="grid">
                    <div class="line"><span>Referencia</span><strong>{{Encode(transaction.PaymentReference)}}</strong></div>
                    <div class="line"><span>Proveedor</span><strong>{{Encode(transaction.ProviderName)}}</strong></div>
                    <div class="line"><span>Modalidad</span><strong>{{Encode(transaction.DeliveryAmount <= 0 ? "Recojo por cliente" : "Entrega a domicilio")}}</strong></div>
                    <div class="line"><span>Cliente</span><strong>{{Encode(transaction.CustomerName)}}</strong></div>
                    <div class="line"><span>Email</span><strong>{{Encode(transaction.CustomerEmail)}}</strong></div>
                    <div class="line"><span>Producto</span><strong>{{Encode(transaction.ProductName)}}</strong></div>
                    <div class="line"><span>Artesana / vendedor</span><strong>{{Encode(transaction.VendorName)}}</strong></div>
                    <div class="line"><span>Direccion</span><strong>{{Encode(transaction.CustomerAddress)}}</strong></div>
                    <div class="line"><span>Total</span><strong>{{transaction.TotalAmount:0.00}} {{Encode(transaction.Currency)}}</strong></div>
                    <div class="line"><span>Creado</span><strong>{{transaction.CreatedAt:yyyy-MM-dd HH:mm}}</strong></div>
                    <div class="line"><span>Vence</span><strong>{{transaction.ExpiresAt:yyyy-MM-dd HH:mm}}</strong></div>
                </section>
                <button onclick="window.print()">Imprimir comprobante</button>
            </main>
        </body>
        </html>
        """;

        return Content(html, "text/html");
    }

    [HttpGet("qr-bcb/confirmacion")]
    [HttpGet("~/api/payments/qr-bcb/confirmation")]
    public IActionResult ConfirmarPagoQr(
        [FromQuery(Name = "referencia")] string? referencia,
        [FromQuery(Name = "reference")] string? reference)
    {
        return Ok(new
        {
            proveedor = "QR BCB Bolivia Simulado",
            estado = "confirmacion-simulada-recibida",
            referencia = referencia ?? reference
        });
    }

    private static string Encode(string value) => WebUtility.HtmlEncode(value);
}
