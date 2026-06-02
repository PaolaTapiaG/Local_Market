namespace Aplication;

public static class DomainConstants
{
    public static class DefaultCoordinates
    {
        public const decimal TarijaLatitude = -21.5355m;
        public const decimal TarijaLongitude = -64.7296m;
    }

    public static class EntityStatuses
    {
        public const string Active = "ACTIVA";
        public const string Inactive = "INACTIVO";
        public const string Pending = "PENDIENTE";
        public const string Closed = "CERRADA";
    }

    public static class CartStatuses
    {
        public const string Closed = "CERRADO";
    }

    public static class OrderStatuses
    {
        public const string Pending = "PENDIENTE";
        public const string WaitingForPayment = "ESPERANDO_PAGO";
        public const string PartialPayment = "PAGO_PARCIAL";
        public const string Paid = "PAGADO";
        public const string Accepted = "ACEPTADO";
        public const string InPreparation = "EN_PREPARACION";
        public const string InTransit = "EN_CAMINO";
        public const string Delivered = "ENTREGADO";
        public const string Cancelled = "CANCELADO";
    }

    public static class StoreOrderStatuses
    {
        public const string Pending = "PENDIENTE";
        public const string Accepted = "ACEPTADO";
        public const string InPreparation = "EN_PREPARACION";
        public const string Ready = "LISTO";
        public const string InTransit = "EN_CAMINO";
        public const string Delivered = "ENTREGADO";
        public const string Cancelled = "CANCELADO";
    }

    public static class DeliveryStatuses
    {
        public const string Pending = "PENDIENTE";
        public const string Preparing = "PREPARANDO";
        public const string InTransit = "EN_CAMINO";
        public const string Delivered = "ENTREGADO";
        public const string PickedUp = "RECOGIDO";
        public const string Cancelled = "CANCELADO";
    }

    public static class PaymentStatuses
    {
        public const string Pending = "PENDIENTE";
        public const string Approved = "APROBADO";
    }

    public static class DeliveryTypes
    {
        public const string StorePickup = "RECOJO_EN_TIENDA";
        public const string Delivery = "DELIVERY";
    }

    public static class PaymentMethods
    {
        public const string QrLocal = "QR LOCAL";
        public const string Cash = "EFECTIVO";
    }

    public static class UserRoles
    {
        public const string Administrator = "ADMINISTRADOR";
        public const string Seller = "VENDEDOR";
        public const string Customer = "CLIENTE";
        public const string Buyer = "COMPRADOR";
    }

    public static class ProductStatuses
    {
        public const string Available = "DISPONIBLE";
        public const string OutOfStock = "AGOTADO";
    }

    public static class DefaultTextValues
    {
        public const string UnregisteredZone = "Zona no registrada";
        public const string DefaultCity = "Tarija";
        public const string DefaultDepartment = "Tarija";
        public const string DefaultStoreName = "Nueva tienda artesanal";
        public const string IndependentSeller = "Vendedor independiente";
        public const string NoImagePath = "/productos/sin-imagen.svg";
    }

    public static class DeliveryCostCalculation
    {
        public const decimal MinimumBaseCost = 5m;

        public const decimal RatePerKm = 1.8m;

        public const decimal FixedAdditionalCost = 4m;

        public const decimal LongDistanceThresholdKm = 8m;

        public const decimal BaseDeliveryFee = 7m;

        public const decimal ExtraFeePerKm = 1.75m;
    }

    public static class QrGeneration
    {
        public const int MatrixSize = 29;
        public const int ModuleSize = 7;
        public const int SvgWidth = 260;
        public const int SvgHeight = 320;
        public const int CornerRadius = 18;
    }

    public static class PaymentReferencePrefixes
    {
        public const string Cash = "EFECTIVO";
        public const string QrLocal = "QR-LOCAL";
    }

    public static class Currencies
    {
        public const string BolivianBoliviano = "BOB";
    }

    public static class Messages
    {
        public const string CashPaymentPending = "Pago en efectivo pendiente de confirmacion contra entrega.";
        public const string QrPaymentPending = "Pago QR local pendiente de confirmacion.";
        public const string OrderRegisteredCash = "Pedido registrado. El pago se confirmara en efectivo al recibir o recoger el producto.";
        public const string OrderRegisteredQr = "Pedido registrado. Escanea el QR local y conserva el comprobante.";
        public const string ProductPickedUp = "Producto marcado como recogido por el comprador.";
        public const string ProductDelivered = "Producto marcado como entregado por el comprador.";
    }
}


public static class UserStatuses
{
    public const string Active = "ACTIVO";
    public const string Inactive = "INACTIVO";
    public const string Blocked = "BLOQUEADO";
}

public static class SessionStatuses
{
    public const string Active = "ACTIVA";
    public const string Closed = "CERRADA";
    public const string Expired = "EXPIRADA";
}

public static class StoreStatuses
{
    public const string Active = "ACTIVA";
    public const string Inactive = "INACTIVA";
    public const string Suspended = "SUSPENDIDA";
}
