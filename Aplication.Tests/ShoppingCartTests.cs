using Dominio.Entities;

namespace Aplication.Tests;

public sealed class ShoppingCartTests
{
    // RED: Pruebas que fallan inicialmente
    
    [Fact]
    public void Cart_CreateNew_ShouldInitializeEmpty()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        
        // Act
        var cart = new ShoppingCart(customerId);
        
        // Assert
        Assert.Equal(customerId, cart.CustomerId);
        Assert.Empty(cart.Items);
        Assert.Equal(0m, cart.TotalAmount);
        Assert.Equal(0, cart.TotalItems);
    }
    
    [Fact]
    public void Cart_AddItem_WhenNewProduct_ShouldAddItem()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        var productName = "Manta Andina";
        var price = 180m;
        var quantity = 2;
        
        // Act
        cart.AddItem(productId, productName, price, quantity);
        
        // Assert
        Assert.Single(cart.Items);
        Assert.Equal(360m, cart.TotalAmount);
        Assert.Equal(2, cart.TotalItems);
    }
    
    [Fact]
    public void Cart_AddItem_WhenExistingProduct_ShouldUpdateQuantity()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 2);
        
        // Act
        cart.AddItem(productId, "Manta Andina", 180m, 3);
        
        // Assert
        Assert.Single(cart.Items);
        Assert.Equal(5, cart.Items.First().Quantity);
        Assert.Equal(900m, cart.TotalAmount);
    }
    
    [Fact]
    public void Cart_RemoveItem_WhenExists_ShouldRemoveItem()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 2);
        
        // Act
        cart.RemoveItem(productId);
        
        // Assert
        Assert.Empty(cart.Items);
        Assert.Equal(0m, cart.TotalAmount);
    }
    
    [Fact]
    public void Cart_UpdateQuantity_WhenPositive_ShouldUpdate()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 2);
        
        // Act
        cart.UpdateQuantity(productId, 5);
        
        // Assert
        Assert.Equal(5, cart.Items.First().Quantity);
        Assert.Equal(900m, cart.TotalAmount);
    }
    
    [Fact]
    public void Cart_UpdateQuantity_WhenZero_ShouldRemoveItem()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 2);
        
        // Act
        cart.UpdateQuantity(productId, 0);
        
        // Assert
        Assert.Empty(cart.Items);
    }
    
    [Fact]
    public void Cart_Clear_ShouldRemoveAllItems()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        cart.AddItem(Guid.NewGuid(), "Producto 1", 100m, 1);
        cart.AddItem(Guid.NewGuid(), "Producto 2", 200m, 2);
        
        // Act
        cart.Clear();
        
        // Assert
        Assert.Empty(cart.Items);
        Assert.Equal(0m, cart.TotalAmount);
    }
    
    [Fact]
    public void Cart_IsEmpty_WhenNoItems_ShouldReturnTrue()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        
        // Act & Assert
        Assert.True(cart.IsEmpty);
        
        // Add item
        cart.AddItem(Guid.NewGuid(), "Producto", 100m, 1);
        Assert.False(cart.IsEmpty);
    }
    
    [Fact]
    public void CartItem_CalculateSubtotal_ShouldReturnCorrectAmount()
    {
        // Arrange
        var item = new CartItem(Guid.NewGuid(), "Manta Andina", 180m, 3);
        
        // Act & Assert
        Assert.Equal(540m, item.Subtotal);
    }
    
    [Fact]
    public void Cart_ValidateStock_WhenAllAvailable_ShouldReturnTrue()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 5);
        
        var stock = new Stock(productId, 10);
        var stocks = new Dictionary<Guid, Stock> { { productId, stock } };
        
        // Act & Assert
        Assert.True(cart.ValidateStock(stocks));
    }
    
    [Fact]
    public void Cart_ValidateStock_WhenInsufficient_ShouldReturnFalse()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId = Guid.NewGuid();
        cart.AddItem(productId, "Manta Andina", 180m, 15);
        
        var stock = new Stock(productId, 10);
        var stocks = new Dictionary<Guid, Stock> { { productId, stock } };
        
        // Act & Assert
        Assert.False(cart.ValidateStock(stocks));
    }
    
    [Fact]
    public void Cart_CreateOrder_ShouldGenerateOrderWithItems()
    {
        // Arrange
        var cart = new ShoppingCart(Guid.NewGuid());
        var productId1 = Guid.NewGuid();
        var productId2 = Guid.NewGuid();
        cart.AddItem(productId1, "Manta Andina", 180m, 2);
        cart.AddItem(productId2, "Ceramica", 95m, 1);
        
        // Act
        var order = cart.CreateOrder();
        
        // Assert
        Assert.NotNull(order);
        Assert.Equal(2, order.Items.Count);
        Assert.Equal(455m, order.TotalAmount);
        Assert.Equal(OrderStatus.Pending, order.Status);
    }
}
