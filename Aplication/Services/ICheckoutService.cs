using Aplication.DTOs;

namespace Aplication.Services;

public interface ICheckoutService
{
    Task<CreatePaymentResponse> CreatePaymentAsync(CreatePaymentRequest request, CancellationToken cancellationToken);
}
