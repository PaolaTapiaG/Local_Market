namespace Dominio.Entities;

public sealed class Order
{
    public Guid Id { get; private set; }
    public Guid CustomerId { get; private set; }
    public IReadOnlyCollection<OrderItem> Items { get; private set; }
    public decimal TotalAmount { get; private set; }
    public OrderStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? PaidAt { get; private set; }
    public DateTime? ShippedAt { get; private set; }
    public DateTime? DeliveredAt { get; private set; }
    public DateTime? CancelledAt { get; private set; }
    public string? CancellationReason { get; private set; }
    
    public Order(Guid customerId, List<OrderItem> items)
    {
        if (items == null || !items.Any())
            throw new ArgumentException("Order must have at least one item", nameof(items));
            
        Id = Guid.NewGuid();
        CustomerId = customerId;
        Items = items.AsReadOnly();
        TotalAmount = items.Sum(i => i.Subtotal);
        Status = OrderStatus.Pending;
        CreatedAt = DateTime.UtcNow;
    }
    
    public void Confirm()
    {
        CurrentState.Confirm(this);
    }
    
    public void Pay()
    {
        CurrentState.Pay(this);
    }
    
    public void Ship()
    {
        CurrentState.Ship(this);
    }
    
    public void Deliver()
    {
        CurrentState.Deliver(this);
    }
    
    public void Cancel(string reason)
    {
        CurrentState.Cancel(this, reason);
    }
    
    public bool CanTransitionTo(OrderStatus newStatus)
    {
        return CurrentState.CanTransitionTo(newStatus);
    }

    private IOrderState CurrentState => OrderStateFactory.Create(Status);

    internal void MarkConfirmed()
    {
        Status = OrderStatus.Confirmed;
    }

    internal void MarkPaid()
    {
        Status = OrderStatus.Paid;
        PaidAt = DateTime.UtcNow;
    }

    internal void MarkShipped()
    {
        Status = OrderStatus.Shipped;
        ShippedAt = DateTime.UtcNow;
    }

    internal void MarkDelivered()
    {
        Status = OrderStatus.Delivered;
        DeliveredAt = DateTime.UtcNow;
    }

    internal void MarkCancelled(string? reason)
    {
        Status = OrderStatus.Cancelled;
        CancelledAt = DateTime.UtcNow;
        CancellationReason = reason ?? "No reason provided";
    }
}

public sealed class OrderItem
{
    public Guid ProductId { get; private set; }
    public string ProductName { get; private set; }
    public decimal UnitPrice { get; private set; }
    public int Quantity { get; private set; }
    public decimal Subtotal => UnitPrice * Quantity;
    
    public OrderItem(Guid productId, string productName, decimal unitPrice, int quantity)
    {
        ProductId = productId;
        ProductName = productName;
        UnitPrice = unitPrice;
        Quantity = quantity;
    }
}

public enum OrderStatus
{
    Pending,
    Confirmed,
    Paid,
    Shipped,
    Delivered,
    Cancelled
}
