namespace Dominio.Entities;

public sealed class ShoppingCart
{
    private readonly List<CartItem> _items = new();
    
    public Guid CustomerId { get; private set; }
    public IReadOnlyCollection<CartItem> Items => _items.AsReadOnly();
    public decimal TotalAmount => _items.Sum(i => i.Subtotal);
    public int TotalItems => _items.Sum(i => i.Quantity);
    public bool IsEmpty => !_items.Any();
    
    public ShoppingCart(Guid customerId)
    {
        CustomerId = customerId;
    }
    
    public void AddItem(Guid productId, string productName, decimal price, int quantity)
    {
        if (quantity <= 0)
            throw new ArgumentException("Quantity must be positive", nameof(quantity));
            
        var existingItem = _items.FirstOrDefault(i => i.ProductId == productId);
        
        if (existingItem != null)
        {
            existingItem.IncreaseQuantity(quantity);
        }
        else
        {
            _items.Add(new CartItem(productId, productName, price, quantity));
        }
    }
    
    public void RemoveItem(Guid productId)
    {
        var item = _items.FirstOrDefault(i => i.ProductId == productId);
        if (item != null)
        {
            _items.Remove(item);
        }
    }
    
    public void UpdateQuantity(Guid productId, int quantity)
    {
        if (quantity < 0)
            throw new ArgumentException("Quantity cannot be negative", nameof(quantity));
            
        var item = _items.FirstOrDefault(i => i.ProductId == productId);
        if (item == null)
            throw new InvalidOperationException($"Product {productId} not found in cart");
            
        if (quantity == 0)
        {
            _items.Remove(item);
        }
        else
        {
            item.SetQuantity(quantity);
        }
    }
    
    public void Clear()
    {
        _items.Clear();
    }
    
    public bool ValidateStock(Dictionary<Guid, Stock> stocks)
    {
        foreach (var item in _items)
        {
            if (!stocks.TryGetValue(item.ProductId, out var stock))
                return false;
                
            if (!stock.HasSufficientStock(item.Quantity))
                return false;
        }
        return true;
    }
    
    public Order CreateOrder()
    {
        var orderItems = _items.Select(i => new OrderItem(i.ProductId, i.ProductName, i.UnitPrice, i.Quantity)).ToList();
        return new Order(CustomerId, orderItems);
    }
}

public sealed class CartItem
{
    public Guid ProductId { get; private set; }
    public string ProductName { get; private set; }
    public decimal UnitPrice { get; private set; }
    public int Quantity { get; private set; }
    public decimal Subtotal => UnitPrice * Quantity;
    
    public CartItem(Guid productId, string productName, decimal unitPrice, int quantity)
    {
        if (string.IsNullOrWhiteSpace(productName))
            throw new ArgumentException("Product name cannot be empty", nameof(productName));
        if (unitPrice < 0)
            throw new ArgumentException("Price cannot be negative", nameof(unitPrice));
        if (quantity <= 0)
            throw new ArgumentException("Quantity must be positive", nameof(quantity));
            
        ProductId = productId;
        ProductName = productName;
        UnitPrice = unitPrice;
        Quantity = quantity;
    }
    
    internal void IncreaseQuantity(int amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive", nameof(amount));
        Quantity += amount;
    }
    
    internal void SetQuantity(int quantity)
    {
        if (quantity <= 0)
            throw new ArgumentException("Quantity must be positive", nameof(quantity));
        Quantity = quantity;
    }
}
