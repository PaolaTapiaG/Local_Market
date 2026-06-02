using static Aplication.DomainConstants;

namespace Aplication.Services;

public sealed class DeliveryTypeNormalizer : IDeliveryTypeNormalizer
{
    public string Normalize(string? deliveryType)
    {
        if (string.IsNullOrWhiteSpace(deliveryType))
        {
            return DeliveryTypes.Delivery;
        }

        var normalized = deliveryType.Trim();

        if (IsStorePickupVariant(normalized))
        {
            return DeliveryTypes.StorePickup;
        }

        return DeliveryTypes.Delivery;
    }

    private static bool IsStorePickupVariant(string deliveryType)
    {
        return string.Equals(deliveryType, DeliveryTypes.StorePickup, StringComparison.OrdinalIgnoreCase)
            || string.Equals(deliveryType, "recojo", StringComparison.OrdinalIgnoreCase)
            || string.Equals(deliveryType, "pickup", StringComparison.OrdinalIgnoreCase);
    }
}
