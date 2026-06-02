namespace Dominio.Entities;

internal interface IOrderState
{
    bool CanTransitionTo(OrderStatus nextStatus);
    void Cancel(Order order, string? reason);
    void Confirm(Order order);
    void Deliver(Order order);
    void Pay(Order order);
    void Ship(Order order);
}

internal static class OrderStateFactory
{
    public static IOrderState Create(OrderStatus status)
    {
        return status switch
        {
            OrderStatus.Pending => PendingOrderState.Instance,
            OrderStatus.Confirmed => ConfirmedOrderState.Instance,
            OrderStatus.Paid => PaidOrderState.Instance,
            OrderStatus.Shipped => ShippedOrderState.Instance,
            OrderStatus.Delivered => DeliveredOrderState.Instance,
            OrderStatus.Cancelled => CancelledOrderState.Instance,
            _ => throw new ArgumentOutOfRangeException(nameof(status), status, "Estado de pedido no soportado.")
        };
    }
}

internal abstract class OrderStateBase : IOrderState
{
    public virtual bool CanTransitionTo(OrderStatus nextStatus) => false;

    public virtual void Cancel(Order order, string? reason)
    {
        if (!CanTransitionTo(OrderStatus.Cancelled))
        {
            throw new InvalidOperationException($"Cannot cancel order in {order.Status} status");
        }

        order.MarkCancelled(reason);
    }

    public virtual void Confirm(Order order) => ThrowInvalid("confirm", order.Status);
    public virtual void Deliver(Order order) => ThrowInvalid("deliver", order.Status);
    public virtual void Pay(Order order) => ThrowInvalid("pay", order.Status);
    public virtual void Ship(Order order) => ThrowInvalid("ship", order.Status);

    protected static void ThrowInvalid(string action, OrderStatus status)
    {
        throw new InvalidOperationException($"Cannot {action} order in {status} status");
    }
}

internal sealed class PendingOrderState : OrderStateBase
{
    public static PendingOrderState Instance { get; } = new();

    private PendingOrderState()
    {
    }

    public override bool CanTransitionTo(OrderStatus nextStatus)
    {
        return nextStatus is OrderStatus.Confirmed or OrderStatus.Cancelled;
    }

    public override void Confirm(Order order)
    {
        order.MarkConfirmed();
    }
}

internal sealed class ConfirmedOrderState : OrderStateBase
{
    public static ConfirmedOrderState Instance { get; } = new();

    private ConfirmedOrderState()
    {
    }

    public override bool CanTransitionTo(OrderStatus nextStatus)
    {
        return nextStatus is OrderStatus.Paid or OrderStatus.Cancelled;
    }

    public override void Pay(Order order)
    {
        order.MarkPaid();
    }
}

internal sealed class PaidOrderState : OrderStateBase
{
    public static PaidOrderState Instance { get; } = new();

    private PaidOrderState()
    {
    }

    public override bool CanTransitionTo(OrderStatus nextStatus)
    {
        return nextStatus is OrderStatus.Shipped or OrderStatus.Cancelled;
    }

    public override void Ship(Order order)
    {
        order.MarkShipped();
    }
}

internal sealed class ShippedOrderState : OrderStateBase
{
    public static ShippedOrderState Instance { get; } = new();

    private ShippedOrderState()
    {
    }

    public override bool CanTransitionTo(OrderStatus nextStatus)
    {
        return nextStatus is OrderStatus.Delivered or OrderStatus.Cancelled;
    }

    public override void Deliver(Order order)
    {
        order.MarkDelivered();
    }
}

internal sealed class DeliveredOrderState : OrderStateBase
{
    public static DeliveredOrderState Instance { get; } = new();

    private DeliveredOrderState()
    {
    }

    public override void Cancel(Order order, string? reason)
    {
        throw new InvalidOperationException("Cannot cancel a delivered order");
    }
}

internal sealed class CancelledOrderState : OrderStateBase
{
    public static CancelledOrderState Instance { get; } = new();

    private CancelledOrderState()
    {
    }

    public override void Cancel(Order order, string? reason)
    {
        throw new InvalidOperationException("Order is already cancelled");
    }
}
