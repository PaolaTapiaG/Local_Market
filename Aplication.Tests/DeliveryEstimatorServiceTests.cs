using Aplication.Services;

namespace Aplication.Tests;

public sealed class DeliveryEstimatorServiceTests
{
    [Fact]
    public void Estimate_WhenDistanceIsThreeKm_ShouldCalculateVariableDeliveryFee()
    {
        var service = new DeliveryEstimatorService();

        var result = service.Estimate(3, supportsLocalDelivery: true);

        Assert.Equal(3, result.DistanceKm);
        Assert.Equal(10.50m, result.DeliveryFee);
        Assert.Equal("Entrega local el mismo dia", result.DeliveryWindow);
    }

    [Fact]
    public void Estimate_WhenArtisanDoesNotSupportLocalDelivery_ShouldReturnZeroFee()
    {
        var service = new DeliveryEstimatorService();

        var result = service.Estimate(5.25, supportsLocalDelivery: false);

        Assert.Equal(5.25, result.DistanceKm);
        Assert.Equal(0m, result.DeliveryFee);
        Assert.Equal("Coordinacion directa con la artesana", result.DeliveryWindow);
    }

    [Fact]
    public void Estimate_WhenDistanceIsLong_ShouldScheduleDeliveryInTwentyFourToFortyEightHours()
    {
        var service = new DeliveryEstimatorService();

        var result = service.Estimate(9, supportsLocalDelivery: true);

        Assert.Equal(21m, result.DeliveryFee);
        Assert.Equal("Entrega programada en 24 a 48 horas", result.DeliveryWindow);
    }
}
