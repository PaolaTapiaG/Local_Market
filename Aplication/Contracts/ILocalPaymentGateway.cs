using Dominio.Entities;

namespace Aplication.Contracts;

public interface ILocalPaymentGateway
{
    Task<PaymentConfirmation> CreatePaymentAsync(PaymentOrder order, CancellationToken cancellationToken);
}
