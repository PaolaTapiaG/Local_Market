using Aplication.Contracts;
using Aplication.DTOs;
using Aplication.Services;
using Dominio.Entities;

namespace Aplication.Tests;

public sealed class CheckoutServiceTests
{
    [Fact]
    public async Task CreatePaymentAsync_WhenDeliveryModeIsPickup_ShouldNotChargeDeliveryFee()
    {
        var product = BuildProduct(price: 180m);
        var gateway = new CapturingLocalPaymentGateway();
        var transactions = new InMemoryPaymentTransactionRepository();
        var service = CreateService(product, gateway, transactions);

        var result = await service.CreatePaymentAsync(
            new CreatePaymentRequest
            {
                ProductId = product.Id,
                CustomerName = "Paola Andrea",
                CustomerAddress = "Ubicacion actual",
                DeliveryMode = "recojo",
                Latitude = -21.5355,
                Longitude = -64.7296
            },
            CancellationToken.None);

        Assert.Equal("recojo", result.DeliveryMode);
        Assert.Equal(0m, result.DeliveryAmount);
        Assert.Equal(180m, result.TotalAmount);
        Assert.Equal(180m, gateway.LastOrder?.TotalAmount);
        Assert.NotNull(transactions.SavedTransaction);
        Assert.Equal(result.PaymentReference, transactions.SavedTransaction.PaymentReference);
    }

    [Fact]
    public async Task CreatePaymentAsync_WhenDeliveryModeIsDelivery_ShouldAddDistanceBasedDeliveryFee()
    {
        var product = BuildProduct(price: 48m);
        var gateway = new CapturingLocalPaymentGateway();
        var service = CreateService(product, gateway, new InMemoryPaymentTransactionRepository());

        var result = await service.CreatePaymentAsync(
            new CreatePaymentRequest
            {
                ProductId = product.Id,
                CustomerName = "Paola Andrea",
                CustomerAddress = "Plaza Luis de Fuentes",
                DeliveryMode = "entrega",
                Latitude = -21.5355,
                Longitude = -64.7296
            },
            CancellationToken.None);

        Assert.Equal("entrega", result.DeliveryMode);
        Assert.Equal(7m, result.DeliveryAmount);
        Assert.Equal(55m, result.TotalAmount);
        Assert.Equal(55m, gateway.LastOrder?.TotalAmount);
    }

    [Fact]
    public async Task CreatePaymentAsync_WhenProductDoesNotExist_ShouldFailFast()
    {
        var service = CreateService(product: null, new CapturingLocalPaymentGateway(), new InMemoryPaymentTransactionRepository());

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.CreatePaymentAsync(
                new CreatePaymentRequest
                {
                    ProductId = Guid.NewGuid(),
                    CustomerName = "Paola Andrea",
                    CustomerAddress = "Tarija"
                },
                CancellationToken.None));
    }

    private static CheckoutService CreateService(
        Product? product,
        CapturingLocalPaymentGateway gateway,
        InMemoryPaymentTransactionRepository transactions)
    {
        return new CheckoutService(
            new FakeMarketplaceRepository(product),
            gateway,
            transactions,
            new DeliveryEstimatorService());
    }

    private static Product BuildProduct(decimal price)
    {
        return new Product
        {
            Id = Guid.NewGuid(),
            VendorId = Guid.NewGuid(),
            VendorName = "Tejidos Illimani",
            Name = "Manta andina tejida a mano",
            Category = "Textiles",
            Description = "Manta artesanal de alpaca.",
            Price = price,
            Currency = "BOB",
            SupportsLocalDelivery = true,
            Location = new GeoPoint(-21.5355, -64.7296),
            ImageUrl = "/productos/manta-andina.svg",
            Tags = new[] { "Textiles", "Alpaca" }
        };
    }

    private sealed class FakeMarketplaceRepository(Product? product) : IMarketplaceRepository
    {
        public Task<IReadOnlyCollection<Product>> GetProductsAsync(CancellationToken cancellationToken)
        {
            IReadOnlyCollection<Product> products = product is null
                ? Array.Empty<Product>()
                : new[] { product };

            return Task.FromResult(products);
        }

        public Task<Product?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken)
        {
            return Task.FromResult(product?.Id == productId ? product : null);
        }

        public Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyCollection<string>>(new[] { "Textiles" });
        }
    }

    private sealed class CapturingLocalPaymentGateway : ILocalPaymentGateway
    {
        public PaymentOrder? LastOrder { get; private set; }

        public Task<PaymentConfirmation> CreatePaymentAsync(PaymentOrder order, CancellationToken cancellationToken)
        {
            LastOrder = order;

            return Task.FromResult(new PaymentConfirmation
            {
                PaymentReference = "QR-LOCAL-TEST",
                ProviderName = "QR local Tarija",
                PaymentUrl = "http://localhost/comprobante?referencia=QR-LOCAL-TEST",
                QrUrl = "data:image/png;base64,TEST",
                TotalAmount = order.TotalAmount,
                Currency = order.Currency,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(15)
            });
        }
    }

    private sealed class InMemoryPaymentTransactionRepository : IPaymentTransactionRepository
    {
        public PaymentTransaction? SavedTransaction { get; private set; }

        public Task SaveAsync(PaymentTransaction transaction, CancellationToken cancellationToken)
        {
            SavedTransaction = transaction;
            return Task.CompletedTask;
        }

        public Task<PaymentTransaction?> GetByReferenceAsync(string paymentReference, CancellationToken cancellationToken)
        {
            return Task.FromResult(
                SavedTransaction?.PaymentReference == paymentReference
                    ? SavedTransaction
                    : null);
        }
    }
}
