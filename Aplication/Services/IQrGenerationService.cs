namespace Aplication.Services;

public interface IQrGenerationService
{
    string GenerateQrDataUrl(string reference, decimal total, string paymentMethod);
}
