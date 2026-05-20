using Aplication.DTOs;
using Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/pedidos")]
public sealed class CheckoutController(ICheckoutService checkoutService) : ControllerBase
{
    [HttpPost("pago-local")]
    [HttpPost("~/api/checkout/local-payment")]
    public async Task<ActionResult<CreatePaymentResponse>> CrearPagoLocal(
        [FromBody] CreatePaymentRequest request,
        CancellationToken cancellationToken)
    {
        var result = await checkoutService.CreatePaymentAsync(request, cancellationToken);
        return Ok(result);
    }
}
