namespace Dominio.Entities;

public sealed class Stock
{
    public Guid ProductId { get; private set; }
    public int Quantity { get; private set; }
    public int ReservedQuantity { get; private set; }
    
    public bool IsAvailable => Quantity > 0;
    public int AvailableQuantity => Quantity - ReservedQuantity;
    
    public Stock(Guid productId, int quantity)
    {
        if (quantity < 0)
            throw new ArgumentException("Quantity cannot be negative", nameof(quantity));
            
        ProductId = productId;
        Quantity = quantity;
        ReservedQuantity = 0;
    }
    
    public void Decrement(int amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive", nameof(amount));
            
        if (amount > Quantity)
            throw new InvalidOperationException($"Insufficient stock. Available: {Quantity}, Requested: {amount}");
            
        Quantity -= amount;
    }
    
    public void Increment(int amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive", nameof(amount));
            
        Quantity += amount;
    }
    
    public ReservationResult Reserve(int amount)
    {
        if (amount <= 0)
            return new ReservationResult(false, "Amount must be positive");
            
        if (amount > AvailableQuantity)
            return new ReservationResult(false, $"Insufficient stock. Available: {AvailableQuantity}, Requested: {amount}");
            
        ReservedQuantity += amount;
        return new ReservationResult(true, null);
    }
    
    public void ConfirmReservation(int amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive", nameof(amount));
            
        if (amount > ReservedQuantity)
            throw new InvalidOperationException($"Cannot confirm more than reserved. Reserved: {ReservedQuantity}, Requested: {amount}");
            
        ReservedQuantity -= amount;
        Quantity -= amount;
    }
    
    public void CancelReservation(int amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive", nameof(amount));
            
        if (amount > ReservedQuantity)
            throw new InvalidOperationException($"Cannot cancel more than reserved. Reserved: {ReservedQuantity}, Requested: {amount}");
            
        ReservedQuantity -= amount;
    }
    
    public bool HasSufficientStock(int amount)
    {
        return amount > 0 && amount <= AvailableQuantity;
    }
}

public sealed record ReservationResult(bool IsSuccess, string? ErrorMessage);
