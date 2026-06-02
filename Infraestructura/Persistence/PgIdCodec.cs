namespace Infraestructura.Persistence;

internal static class PgIdCodec
{
    private const int ProductMarker = 0x4d4c0001;
    private const int StoreMarker = 0x4d4c0002;
    private const short YearMarker = 0x2026;
    private const short AppMarker = 0x0530;

    public static Guid ProductIdToGuid(long id)
    {
        return Encode(ProductMarker, id);
    }

    public static Guid StoreIdToGuid(long id)
    {
        return Encode(StoreMarker, id);
    }

    public static bool TryGetProductId(Guid value, out long id)
    {
        return TryDecode(value, ProductMarker, out id);
    }

    private static Guid Encode(int marker, long id)
    {
        return new Guid(marker, YearMarker, AppMarker, BitConverter.GetBytes(id));
    }

    private static bool TryDecode(Guid value, int marker, out long id)
    {
        var markerOnly = Encode(marker, 0);
        var valueBytes = value.ToByteArray();
        var markerBytes = markerOnly.ToByteArray();

        for (var index = 0; index < 8; index++)
        {
            if (valueBytes[index] != markerBytes[index])
            {
                id = 0;
                return false;
            }
        }

        id = BitConverter.ToInt64(valueBytes, 8);
        return id > 0;
    }
}
