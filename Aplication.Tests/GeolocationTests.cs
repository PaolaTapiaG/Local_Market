using Dominio.Entities;
using Dominio.Utils;

namespace Aplication.Tests;

public sealed class GeolocationTests
{
    // RED: Pruebas que fallan inicialmente
    
    [Theory]
    [InlineData(-21.5355, -64.7296, -21.5355, -64.7296, 0)] // Mismo punto
    [InlineData(-21.5355, -64.7296, -21.5355, -64.7297, 0.01)] // Muy cercano
    [InlineData(-21.5355, -64.7296, -21.5360, -64.7300, 0.07)] // Cerca
    public void CalculateDistanceKm_BetweenTwoPoints_ShouldReturnExpectedDistance(
        double lat1, double lon1, double lat2, double lon2, double expectedDistanceKm)
    {
        // Arrange
        var origin = new GeoPoint(lat1, lon1);
        var destination = new GeoPoint(lat2, lon2);
        
        // Act
        var distance = GeoCalculator.CalculateDistanceKm(origin, destination);
        
        // Assert
        Assert.True(distance >= 0);
        Assert.True(Math.Abs(distance - expectedDistanceKm) < 0.1, 
            $"Distancia esperada ~{expectedDistanceKm}km, pero fue {distance}km");
    }
    
    [Fact]
    public void CalculateDistanceKm_BetweenTarijaAndSucre_ShouldBeAround280Km()
    {
        // Arrange - Tarija y Sucre son ciudades bolivianas
        var tarija = new GeoPoint(-21.5355, -64.7296);
        var sucre = new GeoPoint(-19.0333, -65.2597);
        
        // Act
        var distance = GeoCalculator.CalculateDistanceKm(tarija, sucre);
        
        // Assert - La distancia real es aproximadamente 280km
        Assert.True(distance > 250 && distance < 320, 
            $"Distancia entre Tarija y Sucre debería ser ~280km, pero fue {distance}km");
    }
    
    [Fact]
    public void CalculateDistanceKm_SamePoint_ShouldReturnZero()
    {
        // Arrange
        var point = new GeoPoint(-21.5355, -64.7296);
        
        // Act
        var distance = GeoCalculator.CalculateDistanceKm(point, point);
        
        // Assert
        Assert.Equal(0, distance, precision: 3);
    }
    
    [Fact]
    public void CalculateDistanceKm_IsSymmetric()
    {
        // Arrange
        var pointA = new GeoPoint(-21.5355, -64.7296);
        var pointB = new GeoPoint(-19.0333, -65.2597);
        
        // Act
        var distanceAB = GeoCalculator.CalculateDistanceKm(pointA, pointB);
        var distanceBA = GeoCalculator.CalculateDistanceKm(pointB, pointA);
        
        // Assert
        Assert.Equal(distanceAB, distanceBA, precision: 6);
    }
    
    [Fact]
    public void DeliveryEstimate_ForShortDistance_ShouldHaveLowFee()
    {
        // Arrange
        var distanceKm = 5.0;
        var supportsLocalDelivery = true;
        
        // Act
        var estimate = DeliveryEstimate.Calculate(distanceKm, supportsLocalDelivery);
        
        // Assert
        Assert.True(estimate.DeliveryFee < 30m, "Envío corto debería tener tarifa baja");
        Assert.True(estimate.DistanceKm == distanceKm);
    }
    
    [Fact]
    public void DeliveryEstimate_ForLongDistance_ShouldHaveHigherFee()
    {
        // Arrange
        var distanceKm = 150.0;
        var supportsLocalDelivery = true;
        
        // Act
        var estimate = DeliveryEstimate.Calculate(distanceKm, supportsLocalDelivery);
        
        // Assert
        Assert.True(estimate.DeliveryFee > 50m, "Envío largo debería tener tarifa más alta");
        Assert.True(estimate.DistanceKm == distanceKm);
    }
    
    [Fact]
    public void DeliveryEstimate_WhenVendorDoesNotSupportLocalDelivery_ShouldReturnZeroFee()
    {
        // Arrange
        var distanceKm = 10.0;
        var supportsLocalDelivery = false;
        
        // Act
        var estimate = DeliveryEstimate.Calculate(distanceKm, supportsLocalDelivery);
        
        // Assert
        Assert.Equal(0m, estimate.DeliveryFee);
        Assert.Contains("no ofrece", estimate.DeliveryWindow);
    }
    
    [Fact]
    public void DeliveryEstimate_ForVeryLongDistance_ShouldNotExceedMaximumFee()
    {
        // Arrange
        var distanceKm = 500.0;
        var supportsLocalDelivery = true;
        
        // Act
        var estimate = DeliveryEstimate.Calculate(distanceKm, supportsLocalDelivery);
        
        // Assert
        Assert.True(estimate.DeliveryFee <= 200m, "Tarifa máxima debería tener límite");
    }
    
    [Theory]
    [InlineData(0, 10)]    // Mismo punto
    [InlineData(5, 15)]    // 5km
    [InlineData(15, 25)]   // 15km
    [InlineData(50, 60)]   // 50km
    public void DeliveryEstimate_DeliveryWindow_ShouldBeReasonable(double distanceKm, int maxHours)
    {
        // Arrange
        var supportsLocalDelivery = true;
        
        // Act
        var estimate = DeliveryEstimate.Calculate(distanceKm, supportsLocalDelivery);
        
        // Assert
        Assert.NotNull(estimate.DeliveryWindow);
        Assert.NotEmpty(estimate.DeliveryWindow);
    }
    
    [Fact]
    public void GeoPoint_CreateWithValidCoordinates_ShouldStoreValues()
    {
        // Arrange & Act
        var point = new GeoPoint(-21.5355, -64.7296);
        
        // Assert
        Assert.Equal(-21.5355, point.Latitude);
        Assert.Equal(-64.7296, point.Longitude);
    }
    
    [Fact]
    public void GeoPoint_Equality_SameCoordinates_ShouldBeEqual()
    {
        // Arrange
        var point1 = new GeoPoint(-21.5355, -64.7296);
        var point2 = new GeoPoint(-21.5355, -64.7296);
        
        // Assert
        Assert.Equal(point1, point2);
    }
    
    [Fact]
    public void GeoPoint_Equality_DifferentCoordinates_ShouldNotBeEqual()
    {
        // Arrange
        var point1 = new GeoPoint(-21.5355, -64.7296);
        var point2 = new GeoPoint(-21.5355, -64.7297);
        
        // Assert
        Assert.NotEqual(point1, point2);
    }
}

// Extensión para DeliveryEstimate para soportar las pruebas
public static class DeliveryEstimateExtensions
{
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
        
        // Tarifa base + tarifa por km (con límite máximo)
        var baseFee = 10m;
        var perKmRate = 0.5m;
        var calculatedFee = baseFee + (decimal)distanceKm * perKmRate;
        var maxFee = 200m;
        var finalFee = Math.Min(calculatedFee, maxFee);
        
        // Estimación de tiempo basada en distancia
        var hours = Math.Max(1, (int)(distanceKm / 20)); // Asume 20km/h promedio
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
