namespace Aplication.Services;

public interface IPaymentReferenceBuilder
{
    string BuildReference(string paymentMethod, long orderId);

    bool IsCashPayment(string paymentMethod);

    bool IsQrPayment(string paymentMethod);
}
