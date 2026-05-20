using Dominio.Entities;

namespace Aplication.Services;

public sealed class DeliveryEstimatorService
{
    private const decimal BaseDeliveryFee = 7m;
    private const decimal ExtraFeePerKm = 1.75m;
    private const decimal LongDistanceThresholdKm = 8m;

    public DeliveryEstimate Estimate(double distanceKm, bool supportsLocalDelivery)
    {
        if (!supportsLocalDelivery)
        {
            return new DeliveryEstimate
            {
                DistanceKm = Math.Round(distanceKm, 2),
                DeliveryFee = 0m,
                DeliveryWindow = "Coordinacion directa con la artesana"
            };
        }

        var deliveryFee = BaseDeliveryFee + ((decimal)Math.Max(0, distanceKm - 1) * ExtraFeePerKm);
        var deliveryWindow = distanceKm <= (double)LongDistanceThresholdKm
            ? "Entrega local el mismo dia"
            : "Entrega programada en 24 a 48 horas";

        return new DeliveryEstimate
        {
            DistanceKm = Math.Round(distanceKm, 2),
            DeliveryFee = Math.Round(deliveryFee, 2),
            DeliveryWindow = deliveryWindow
        };
    }
}
