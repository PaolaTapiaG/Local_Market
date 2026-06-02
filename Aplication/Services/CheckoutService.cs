using Aplication.Contracts;
using Aplication.DTOs;
using Dominio.Entities;
using Dominio.Utils;

namespace Aplication.Services;

public sealed class CheckoutService(
    IMarketplaceRepository marketplaceRepository,
    ILocalPaymentGateway localPaymentGateway,
    IPaymentTransactionRepository paymentTransactionRepository,
    DeliveryEstimatorService deliveryEstimatorService) : ICheckoutService
{
    public async Task<CreatePaymentResponse> CreatePaymentAsync(CreatePaymentRequest request, CancellationToken cancellationToken)
    {
        var product = await marketplaceRepository.GetProductByIdAsync(request.ProductId, cancellationToken)
            ?? throw new KeyNotFoundException("No se encontro el producto seleccionado.");

        var customerLocation = ResolveCustomerLocation(request);
        var distanceKm = GeoCalculator.CalculateDistanceKm(customerLocation, product.Location);
        var isPickup = IsPickup(request.DeliveryMode);
        var delivery = isPickup
            ? new DeliveryEstimate
            {
                DistanceKm = Math.Round(distanceKm, 2),
                DeliveryFee = 0m,
                DeliveryWindow = "Recojo por el cliente en el punto del artesano"
            }
            : deliveryEstimatorService.Estimate(distanceKm, product.SupportsLocalDelivery);
        var totalAmount = product.Price + delivery.DeliveryFee;
        var deliveryMode = isPickup ? "recojo" : "entrega";

        var paymentOrder = new PaymentOrder
        {
            CustomerName = request.CustomerName,
            CustomerEmail = string.IsNullOrWhiteSpace(request.CustomerEmail)
                ? "comprador@mercadolocal.tarija.bo"
                : request.CustomerEmail,
            CustomerAddress = request.CustomerAddress,
            CustomerPhone = request.CustomerPhone ?? "555-0000",
            ProductName = product.Name,
            VendorName = product.VendorName,
            DeliveryMode = deliveryMode,
            ProductAmount = product.Price,
            DeliveryAmount = delivery.DeliveryFee,
            TotalAmount = totalAmount,
            Currency = product.Currency
        };

        var confirmation = await localPaymentGateway.CreatePaymentAsync(paymentOrder, cancellationToken);
        await paymentTransactionRepository.SaveAsync(
            PaymentTransaction.FromPayment(product.Id, paymentOrder, confirmation),
            cancellationToken);

        return new CreatePaymentResponse
        {
            ProductName = product.Name,
            VendorName = product.VendorName,
            ProductAmount = product.Price,
            DeliveryAmount = delivery.DeliveryFee,
            TotalAmount = confirmation.TotalAmount,
            Currency = product.Currency,
            DistanceKm = delivery.DistanceKm,
            DeliveryWindow = delivery.DeliveryWindow,
            DeliveryMode = deliveryMode,
            PaymentReference = confirmation.PaymentReference,
            ProviderName = confirmation.ProviderName,
            PaymentUrl = confirmation.PaymentUrl,
            QrUrl = confirmation.QrUrl,
            ExpiresAt = confirmation.ExpiresAt
        };
    }

    private static GeoPoint ResolveCustomerLocation(CreatePaymentRequest request)
    {
        var latitude = request.Latitude ?? -21.5355;
        var longitude = request.Longitude ?? -64.7296;
        return new GeoPoint(latitude, longitude);
    }

    private static bool IsPickup(string? deliveryMode)
    {
        return string.Equals(deliveryMode, "recojo", StringComparison.OrdinalIgnoreCase)
            || string.Equals(deliveryMode, "pickup", StringComparison.OrdinalIgnoreCase);
    }

}
