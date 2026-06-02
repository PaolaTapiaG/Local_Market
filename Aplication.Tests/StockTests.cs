using Dominio.Entities;

namespace Aplication.Tests;

public sealed class StockTests
{
    // RED: Pruebas que fallan inicialmente
    
    [Fact]
    public void Stock_CreateWithValidQuantity_ShouldInitializeCorrectly()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var quantity = 10;
        
        // Act
        var stock = new Stock(productId, quantity);
        
        // Assert
        Assert.Equal(productId, stock.ProductId);
        Assert.Equal(quantity, stock.Quantity);
        Assert.True(stock.IsAvailable);
    }
    
    [Fact]
    public void Stock_CreateWithZeroQuantity_ShouldBeUnavailable()
    {
        // Arrange
        var productId = Guid.NewGuid();
        
        // Act
        var stock = new Stock(productId, 0);
        
        // Assert
        Assert.Equal(0, stock.Quantity);
        Assert.False(stock.IsAvailable);
    }
    
    [Fact]
    public void Stock_Decrement_WhenSufficientStock_ShouldReduceQuantity()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 10);
        
        // Act
        stock.Decrement(3);
        
        // Assert
        Assert.Equal(7, stock.Quantity);
        Assert.True(stock.IsAvailable);
    }
    
    [Fact]
    public void Stock_Decrement_WhenInsufficientStock_ShouldThrowException()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 2);
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => stock.Decrement(5));
    }
    
    [Fact]
    public void Stock_Decrement_WhenExactStock_ShouldBecomeUnavailable()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 5);
        
        // Act
        stock.Decrement(5);
        
        // Assert
        Assert.Equal(0, stock.Quantity);
        Assert.False(stock.IsAvailable);
    }
    
    [Fact]
    public void Stock_Increment_ShouldAddQuantity()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 5);
        
        // Act
        stock.Increment(3);
        
        // Assert
        Assert.Equal(8, stock.Quantity);
        Assert.True(stock.IsAvailable);
    }
    
    [Fact]
    public void Stock_Reserve_WhenSufficientStock_ShouldReserveQuantity()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 10);
        
        // Act
        var reservation = stock.Reserve(4);
        
        // Assert
        Assert.True(reservation.IsSuccess);
        Assert.Equal(4, stock.ReservedQuantity);
        Assert.Equal(6, stock.AvailableQuantity);
    }
    
    [Fact]
    public void Stock_Reserve_WhenInsufficientStock_ShouldFail()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 2);
        
        // Act
        var reservation = stock.Reserve(5);
        
        // Assert
        Assert.False(reservation.IsSuccess);
        Assert.Equal(0, stock.ReservedQuantity);
    }
    
    [Fact]
    public void Stock_ConfirmReservation_ShouldDecrementFromStock()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 10);
        stock.Reserve(4);
        
        // Act
        stock.ConfirmReservation(4);
        
        // Assert
        Assert.Equal(6, stock.Quantity);
        Assert.Equal(0, stock.ReservedQuantity);
    }
    
    [Fact]
    public void Stock_CancelReservation_ShouldReleaseReservedQuantity()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 10);
        stock.Reserve(4);
        
        // Act
        stock.CancelReservation(4);
        
        // Assert
        Assert.Equal(10, stock.Quantity);
        Assert.Equal(0, stock.ReservedQuantity);
        Assert.Equal(10, stock.AvailableQuantity);
    }
    
    [Fact]
    public void Stock_HasSufficientStock_WhenEnoughAvailable_ShouldReturnTrue()
    {
        // Arrange
        var stock = new Stock(Guid.NewGuid(), 10);
        stock.Reserve(3);
        
        // Act & Assert
        Assert.True(stock.HasSufficientStock(5)); // 10 - 3 = 7 disponibles
        Assert.False(stock.HasSufficientStock(8)); // necesita 8, solo hay 7
    }
}
