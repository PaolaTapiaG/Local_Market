using Dominio.Entities;

namespace Aplication.Contracts;

public interface IPaymentTransactionRepository
{
    Task SaveAsync(PaymentTransaction transaction, CancellationToken cancellationToken);
    Task<PaymentTransaction?> GetByReferenceAsync(string paymentReference, CancellationToken cancellationToken);
}
