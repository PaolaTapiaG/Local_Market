// BAD SMELL: HTML duplicado dentro del controlador.
// El controlador mezcla presentacion HTML con logica de API.

using Microsoft.AspNetCore.Mvc;
using System.Text;

namespace EvidenciasBadSmells.Antes;

[ApiController]
[Route("api/pagos")]
public sealed class PaymentsController : ControllerBase
{
    [HttpGet("{idPago}/comprobante")]
    public IActionResult DescargarComprobante(int idPago)
    {
        var html = new StringBuilder();
        html.Append("<html><body>");
        html.Append("<h1>Comprobante de Pago</h1>");
        html.Append($"<p>Pago: {idPago}</p>");
        html.Append("<p>Estado: PAGADO</p>");
        html.Append("</body></html>");
        return Content(html.ToString(), "text/html");
    }

    [HttpGet("{idPago}/factura")]
    public IActionResult DescargarFactura(int idPago)
    {
        var html = new StringBuilder();
        html.Append("<html><body>");
        html.Append("<h1>Factura de Pago</h1>");
        html.Append($"<p>Pago: {idPago}</p>");
        html.Append("<p>Estado: PAGADO</p>");
        html.Append("</body></html>");
        return Content(html.ToString(), "text/html");
    }
}
