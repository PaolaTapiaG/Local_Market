using Dominio.Entities;

namespace Aplication.Tests;

public sealed class OrderStatusTests
{
    // RED: Pruebas que fallan inicialmente
    
    [Fact]
    public void Order_Create_ShouldInitializeWithPendingStatus()
    {
        // Arrange & Act
        var order = CreateTestOrder();
        
        // Assert
        Assert.Equal(OrderStatus.Pending, order.Status);
        Assert.NotEqual(Guid.Empty, order.Id);
        Assert.NotNull(order.Items);
        Assert.Single(order.Items);
    }
    
    [Fact]
    public void Order_Confirm_WhenPending_ShouldChangeToConfirmed()
    {
        // Arrange
        var order = CreateTestOrder();
        
        // Act
        order.Confirm();
        
        // Assert
        Assert.Equal(OrderStatus.Confirmed, order.Status);
    }
    
    [Fact]
    public void Order_Pay_WhenConfirmed_ShouldChangeToPaid()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        
        // Act
        order.Pay();
        
        // Assert
        Assert.Equal(OrderStatus.Paid, order.Status);
        Assert.NotNull(order.PaidAt);
    }
    
    [Fact]
    public void Order_Ship_WhenPaid_ShouldChangeToShipped()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        order.Pay();
        
        // Act
        order.Ship();
        
        // Assert
        Assert.Equal(OrderStatus.Shipped, order.Status);
        Assert.NotNull(order.ShippedAt);
    }
    
    [Fact]
    public void Order_Deliver_WhenShipped_ShouldChangeToDelivered()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        order.Pay();
        order.Ship();
        
        // Act
        order.Deliver();
        
        // Assert
        Assert.Equal(OrderStatus.Delivered, order.Status);
        Assert.NotNull(order.DeliveredAt);
    }
    
    [Fact]
    public void Order_Cancel_WhenPending_ShouldChangeToCancelled()
    {
        // Arrange
        var order = CreateTestOrder();
        
        // Act
        order.Cancel("Cliente solicitó cancelación");
        
        // Assert
        Assert.Equal(OrderStatus.Cancelled, order.Status);
        Assert.NotNull(order.CancelledAt);
        Assert.Equal("Cliente solicitó cancelación", order.CancellationReason);
    }
    
    [Fact]
    public void Order_Cancel_WhenDelivered_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        order.Pay();
        order.Ship();
        order.Deliver();
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Cancel("Intento tardío"));
    }
    
    [Fact]
    public void Order_Confirm_WhenNotPending_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Confirm());
    }
    
    [Fact]
    public void Order_Pay_WhenNotConfirmed_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder(); // Still pending
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Pay());
    }
    
    [Fact]
    public void Order_Ship_WhenNotPaid_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm(); // Confirmed but not paid
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Ship());
    }
    
    [Fact]
    public void Order_Deliver_WhenNotShipped_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Confirm();
        order.Pay(); // Paid but not shipped
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Deliver());
    }
    
    [Fact]
    public void Order_CanTransitionTo_ShouldReturnCorrectTransitions()
    {
        // Arrange
        var order = CreateTestOrder();
        
        // Assert - Pending can go to Confirmed or Cancelled
        Assert.True(order.CanTransitionTo(OrderStatus.Confirmed));
        Assert.True(order.CanTransitionTo(OrderStatus.Cancelled));
        Assert.False(order.CanTransitionTo(OrderStatus.Paid));
        Assert.False(order.CanTransitionTo(OrderStatus.Shipped));
        Assert.False(order.CanTransitionTo(OrderStatus.Delivered));
        
        // After confirm
        order.Confirm();
        Assert.True(order.CanTransitionTo(OrderStatus.Paid));
        Assert.True(order.CanTransitionTo(OrderStatus.Cancelled));
        Assert.False(order.CanTransitionTo(OrderStatus.Confirmed)); // Already confirmed
        
        // After pay
        order.Pay();
        Assert.True(order.CanTransitionTo(OrderStatus.Shipped));
        Assert.True(order.CanTransitionTo(OrderStatus.Cancelled));
        
        // After ship
        order.Ship();
        Assert.True(order.CanTransitionTo(OrderStatus.Delivered));
        Assert.True(order.CanTransitionTo(OrderStatus.Cancelled));
        
        // After deliver
        order.Deliver();
        Assert.False(order.CanTransitionTo(OrderStatus.Cancelled)); // Cannot cancel delivered
    }
    
    [Fact]
    public void Order_Cancel_WhenAlreadyCancelled_ShouldThrowException()
    {
        // Arrange
        var order = CreateTestOrder();
        order.Cancel("Primera cancelación");
        
        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => order.Cancel("Segunda cancelación"));
    }
    
    private Order CreateTestOrder()
    {
        var items = new List<OrderItem>
        {
            new OrderItem(Guid.NewGuid(), "Manta Andina", 180m, 2)
        };
        return new Order(Guid.NewGuid(), items);
    }
}
