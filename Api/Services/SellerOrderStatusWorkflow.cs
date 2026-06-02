using static Aplication.DomainConstants;

namespace Api.Services;

public interface ISellerOrderStatusWorkflow
{
    SellerOrderStatusTransition Normalize(string requestedStatus, string deliveryType);
}

public sealed record SellerOrderStatusTransition(
    string StoreStatus,
    string OrderStatus,
    string DeliveryStatus);

public sealed class SellerOrderStatusWorkflow : ISellerOrderStatusWorkflow
{
    public SellerOrderStatusTransition Normalize(string requestedStatus, string deliveryType)
    {
        var status = NormalizeStatus(requestedStatus);
        var deliveryStatus = ToDeliveryStatus(status, deliveryType);
        var orderStatus = ToOrderStatus(status);

        return new SellerOrderStatusTransition(status, orderStatus, deliveryStatus);
    }

    private static string NormalizeStatus(string requestedStatus)
    {
        var status = requestedStatus.Trim().ToUpperInvariant();
        return status switch
        {
            "PREPARANDO" => StoreOrderStatuses.InPreparation,
            "PREPARADO" => StoreOrderStatuses.Ready,
            "ENVIADO" => StoreOrderStatuses.InTransit,
            "DESPACHADO" => StoreOrderStatuses.InTransit,
            StoreOrderStatuses.Pending => StoreOrderStatuses.Pending,
            StoreOrderStatuses.Accepted => StoreOrderStatuses.Accepted,
            StoreOrderStatuses.InPreparation => StoreOrderStatuses.InPreparation,
            StoreOrderStatuses.Ready => StoreOrderStatuses.Ready,
            StoreOrderStatuses.InTransit => StoreOrderStatuses.InTransit,
            StoreOrderStatuses.Delivered => StoreOrderStatuses.Delivered,
            StoreOrderStatuses.Cancelled => StoreOrderStatuses.Cancelled,
            _ => throw new InvalidOperationException("Estado de pedido no permitido para vendedor.")
        };
    }

    private static string ToOrderStatus(string storeStatus)
    {
        return storeStatus switch
        {
            StoreOrderStatuses.Accepted => OrderStatuses.Accepted,
            StoreOrderStatuses.InPreparation => OrderStatuses.InPreparation,
            StoreOrderStatuses.Ready => OrderStatuses.InPreparation,
            StoreOrderStatuses.InTransit => OrderStatuses.InTransit,
            StoreOrderStatuses.Delivered => OrderStatuses.Delivered,
            StoreOrderStatuses.Cancelled => OrderStatuses.Cancelled,
            _ => OrderStatuses.Pending
        };
    }

    private static string ToDeliveryStatus(string storeStatus, string deliveryType)
    {
        if (storeStatus == StoreOrderStatuses.Delivered)
        {
            return deliveryType == DeliveryTypes.StorePickup
                ? DeliveryStatuses.PickedUp
                : DeliveryStatuses.Delivered;
        }

        return storeStatus switch
        {
            StoreOrderStatuses.InPreparation => DeliveryStatuses.Preparing,
            StoreOrderStatuses.Ready => DeliveryStatuses.Preparing,
            StoreOrderStatuses.InTransit => DeliveryStatuses.InTransit,
            StoreOrderStatuses.Cancelled => DeliveryStatuses.Cancelled,
            _ => DeliveryStatuses.Pending
        };
    }
}
