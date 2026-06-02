namespace Aplication.Services;

public interface IDeliveryCostCalculator
{
    decimal CalculateDeliveryCost(string deliveryType, decimal? distanceKm);

    decimal CalculateProportionalDeliveryCost(decimal storeSubtotal, decimal orderSubtotal, decimal totalDeliveryCost);
}
