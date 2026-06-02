using static Aplication.DomainConstants;

namespace Aplication.Services;

public sealed class DeliveryCostCalculator : IDeliveryCostCalculator
{
    public decimal CalculateDeliveryCost(string deliveryType, decimal? distanceKm)
    {
        if (string.Equals(deliveryType, DeliveryTypes.StorePickup, StringComparison.OrdinalIgnoreCase))
        {
            return 0;
        }

        var distance = distanceKm ?? 0;
        var calculatedCost = distance * DeliveryCostCalculation.RatePerKm + DeliveryCostCalculation.FixedAdditionalCost;
        var finalCost = Math.Max(DeliveryCostCalculation.MinimumBaseCost, calculatedCost);

        return Math.Round(finalCost, 2);
    }

    public decimal CalculateProportionalDeliveryCost(decimal storeSubtotal, decimal orderSubtotal, decimal totalDeliveryCost)
    {
        if (storeSubtotal <= 0 || orderSubtotal <= 0)
        {
            return 0;
        }

        var proportionalCost = totalDeliveryCost * (storeSubtotal / orderSubtotal);
        return Math.Round(proportionalCost, 2);
    }
}
