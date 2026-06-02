using Aplication.Contracts;
using Dominio.Entities;

namespace Aplication.Tests;

public sealed class LocalPaymentTests
{
    // RED: Pruebas que fallan inicialmente
    
    [Fact]
    public async Task PaymentGateway_CreatePayment_ShouldReturnValidConfirmation()
    {
        // Arrange
        var gateway = new FakeLocalPaymentGateway();
        var order = CreateTestPaymentOrder();
        
        // Act
        var confirmation = await gateway.CreatePaymentAsync(order, CancellationToken.None);
        
        // Assert
        Assert.NotNull(confirmation);
        Assert.NotEmpty(confirmation.PaymentReference);
        Assert.NotEmpty(confirmation.PaymentUrl);
        Assert.NotEmpty(confirmation.QrUrl);
        Assert.Equal(order.TotalAmount, confirmation.TotalAmount);
        Assert.Equal("BOB", confirmation.Currency);
        Assert.True(confirmation.ExpiresAt > DateTimeOffset.UtcNow);
    }
    
    [Fact]
    public void PaymentOrder_CreateWithValidData_ShouldInitializeCorrectly()
    {
        // Arrange & Act
        var order = CreateTestPaymentOrder();
        
        // Assert
        Assert.Equal("Juan Pérez", order.CustomerName);
        Assert.Equal(280m, order.TotalAmount);
        Assert.Equal(180m, order.ProductAmount);
        Assert.Equal(100m, order.DeliveryAmount);
    }
    
    [Fact]
    public void PaymentConfirmation_ValidateQrCode_ShouldReturnTrueForValidQr()
    {
        // Arrange
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "QR-TEST-123",
            PaymentUrl = "https://payment.local/test",
            QrUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
            ProviderName = "QR local Tarija"
        };
        
        // Act & Assert
        Assert.True(confirmation.HasValidQrCode());
    }
    
    [Fact]
    public void PaymentConfirmation_ValidateQrCode_WhenEmpty_ShouldReturnFalse()
    {
        // Arrange
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "QR-TEST-123",
            PaymentUrl = "https://payment.local/test",
            QrUrl = "",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
            ProviderName = "QR local Tarija"
        };
        
        // Act & Assert
        Assert.False(confirmation.HasValidQrCode());
    }
    
    [Fact]
    public void PaymentConfirmation_IsExpired_WhenFutureDate_ShouldReturnFalse()
    {
        // Arrange
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "QR-TEST-123",
            PaymentUrl = "https://payment.local/test",
            QrUrl = "qr-data",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
            ProviderName = "QR local Tarija"
        };
        
        // Act & Assert
        Assert.False(confirmation.IsExpired);
    }
    
    [Fact]
    public void PaymentConfirmation_IsExpired_WhenPastDate_ShouldReturnTrue()
    {
        // Arrange
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "QR-TEST-123",
            PaymentUrl = "https://payment.local/test",
            QrUrl = "qr-data",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(-1),
            ProviderName = "QR local Tarija"
        };
        
        // Act & Assert
        Assert.True(confirmation.IsExpired);
    }
    
    [Fact]
    public void PaymentTransaction_FromPayment_ShouldMapAllFields()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var order = CreateTestPaymentOrder();
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "REF-12345",
            PaymentUrl = "https://payment.local/12345",
            QrUrl = "data:image/png;base64,abc123",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
            ProviderName = "QR local Tarija"
        };
        
        // Act
        var transaction = PaymentTransaction.FromPayment(productId, order, confirmation);
        
        // Assert
        Assert.NotEqual(Guid.Empty, transaction.Id);
        Assert.Equal(productId, transaction.ProductId);
        Assert.Equal(order.CustomerName, transaction.CustomerName);
        Assert.Equal(order.ProductName, transaction.ProductName);
        Assert.Equal(confirmation.PaymentReference, transaction.PaymentReference);
        Assert.Equal("Pendiente", transaction.Status);
    }
    
    [Fact]
    public void PaymentTransaction_MarkAsCompleted_ShouldUpdateStatus()
    {
        // Arrange
        var transaction = CreateTestTransaction();
        
        // Act
        transaction.MarkAsCompleted();
        
        // Assert
        Assert.Equal("Completado", transaction.Status);
        Assert.NotNull(transaction.CompletedAt);
    }
    
    [Fact]
    public void PaymentTransaction_MarkAsFailed_ShouldUpdateStatus()
    {
        // Arrange
        var transaction = CreateTestTransaction();
        
        // Act
        transaction.MarkAsFailed("Fondos insuficientes");
        
        // Assert
        Assert.Equal("Fallido", transaction.Status);
        Assert.Equal("Fondos insuficientes", transaction.FailureReason);
    }
    
    [Fact]
    public void PaymentTransaction_CanBeCompleted_WhenPending_ShouldReturnTrue()
    {
        // Arrange
        var transaction = CreateTestTransaction();
        
        // Act & Assert
        Assert.True(transaction.CanBeCompleted);
    }
    
    [Fact]
    public void PaymentTransaction_CanBeCompleted_WhenAlreadyCompleted_ShouldReturnFalse()
    {
        // Arrange
        var transaction = CreateTestTransaction();
        transaction.MarkAsCompleted();
        
        // Act & Assert
        Assert.False(transaction.CanBeCompleted);
    }
    
    [Fact]
    public void PaymentTransaction_CanBeCompleted_WhenExpired_ShouldReturnFalse()
    {
        // Arrange
        var transaction = CreateTestTransaction();
        // Simulate expiration by setting ExpiresAt in the past
        typeof(PaymentTransaction).GetProperty("ExpiresAt")?.SetValue(transaction, DateTimeOffset.UtcNow.AddHours(-1));
        
        // Act & Assert
        Assert.False(transaction.CanBeCompleted);
    }
    
    private PaymentOrder CreateTestPaymentOrder()
    {
        return new PaymentOrder
        {
            CustomerName = "Juan Pérez",
            CustomerEmail = "juan@example.com",
            CustomerAddress = "Calle Principal 123",
            CustomerPhone = "555-1234",
            ProductName = "Manta Andina",
            VendorName = "Tejidos Illimani",
            DeliveryMode = "entrega",
            ProductAmount = 180m,
            DeliveryAmount = 100m,
            TotalAmount = 280m,
            Currency = "BOB"
        };
    }
    
    private PaymentTransaction CreateTestTransaction()
    {
        var order = CreateTestPaymentOrder();
        var confirmation = new PaymentConfirmation
        {
            PaymentReference = "REF-TEST",
            PaymentUrl = "https://test.local/pay",
            QrUrl = "qr-data",
            TotalAmount = 280m,
            Currency = "BOB",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
            ProviderName = "QR local Tarija"
        };
        return PaymentTransaction.FromPayment(Guid.NewGuid(), order, confirmation);
    }
    
    private sealed class FakeLocalPaymentGateway : ILocalPaymentGateway
    {
        public Task<PaymentConfirmation> CreatePaymentAsync(PaymentOrder order, CancellationToken cancellationToken)
        {
            var confirmation = new PaymentConfirmation
            {
                PaymentReference = $"QR-{Guid.NewGuid():N}",
                PaymentUrl = $"https://payment.local/{Guid.NewGuid():N}",
                QrUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
                TotalAmount = order.TotalAmount,
                Currency = order.Currency,
                ExpiresAt = DateTimeOffset.UtcNow.AddHours(24),
                ProviderName = "QR local Tarija"
            };
            return Task.FromResult(confirmation);
        }
    }
}
