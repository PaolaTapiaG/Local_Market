namespace Dominio.Entities;

public sealed class DeliveryEstimate
{
    public required double DistanceKm { get; init; }
    public required decimal DeliveryFee { get; init; }
    public required string DeliveryWindow { get; init; }
    
    public static DeliveryEstimate Calculate(double distanceKm, bool supportsLocalDelivery)
    {
        if (!supportsLocalDelivery)
        {
            return new DeliveryEstimate
            {
                DistanceKm = Math.Round(distanceKm, 2),
                DeliveryFee = 0m,
                DeliveryWindow = "El vendedor no ofrece entrega a domicilio"
            };
        }
        
        var baseFee = 10m;
        var perKmRate = 0.5m;
        var calculatedFee = baseFee + (decimal)distanceKm * perKmRate;
        var maxFee = 200m;
        var finalFee = Math.Min(calculatedFee, maxFee);
        
        var hours = Math.Max(1, (int)(distanceKm / 20));
        var deliveryWindow = hours <= 2 
            ? "Entrega express (1-2 horas)" 
            : $"Entrega en {hours}-{hours + 2} horas";
        
        return new DeliveryEstimate
        {
            DistanceKm = Math.Round(distanceKm, 2),
            DeliveryFee = Math.Round(finalFee, 2),
            DeliveryWindow = deliveryWindow
        };
    }
}
