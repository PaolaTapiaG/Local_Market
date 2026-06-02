using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

internal static class CheckoutEndpointTestSupport
{
    public static async Task<MarketplaceItemTest> GetAvailableProductAsync(this HttpClient client)
    {
        var response = await client.GetFromJsonAsync<MarketplaceSearchResponseTest>(
            "/api/catalogo/productos-cercanos?categoria=Textiles&latitud=-21.5355&longitud=-64.7296");

        Assert.NotNull(response);
        return Assert.Single(response.Items.Take(1));
    }

    public static async Task PublishProductAsync(
        this HttpClient client,
        string productName,
        string category,
        decimal price,
        int stock)
    {
        var response = await client.PostAsJsonAsync(
            "/api/admin/productos",
            new
            {
                nombre = productName,
                descripcion = $"Producto local de Tarija para prueba {productName}.",
                precio = price,
                stock,
                categoria = category,
                nombreNegocioArtesano = $"Tienda carrito {productName}",
                especialidadArtesano = category,
                imagenUrl = "/productos/miel-organica.svg",
                latitud = -21.5355m,
                longitud = -64.7296m
            });

        await response.ShouldBeSuccessAsync();
    }

    public static async Task<JsonDocument> GetPortalSummaryAsync(this HttpClient client)
    {
        var response = await client.GetAsync("/api/portal/resumen");
        await response.ShouldBeSuccessAsync();
        return JsonDocument.Parse(await response.Content.ReadAsStringAsync());
    }

    public static long GetActiveBuyerId(this JsonElement root)
    {
        var customerRoleId = root
            .GetProperty("roles")
            .EnumerateArray()
            .Single(role => role.GetProperty("nombreRol").GetString() == "CLIENTE")
            .GetProperty("idRol")
            .GetInt64();
        var customerUserIds = root
            .GetProperty("usuarioRoles")
            .EnumerateArray()
            .Where(item => item.GetProperty("idRol").GetInt64() == customerRoleId)
            .Select(item => item.GetProperty("idUsuario").GetInt64())
            .ToHashSet();

        return root
            .GetProperty("usuarios")
            .EnumerateArray()
            .First(user =>
                customerUserIds.Contains(user.GetProperty("idUsuario").GetInt64()) &&
                user.GetProperty("estado").GetString() == "ACTIVO")
            .GetProperty("idUsuario")
            .GetInt64();
    }

    public static long GetPaymentMethodId(this JsonElement root, string name)
    {
        return root
            .GetProperty("metodosPago")
            .EnumerateArray()
            .First(method =>
                method.GetProperty("nombreMetodo").GetString() == name &&
                method.GetProperty("estado").GetString() == "ACTIVO")
            .GetProperty("idMetodoPago")
            .GetInt64();
    }

    public static long GetProductId(this JsonElement root, string name)
    {
        return root
            .GetProperty("productos")
            .EnumerateArray()
            .First(product => product.GetProperty("nombreProducto").GetString() == name)
            .GetProperty("idProducto")
            .GetInt64();
    }

    public static long GetStoreIdByProductId(this JsonElement root, long productId)
    {
        return root
            .GetProperty("productos")
            .EnumerateArray()
            .First(product => product.GetProperty("idProducto").GetInt64() == productId)
            .GetProperty("idTienda")
            .GetInt64();
    }

    public static long GetSellerUserIdByProductId(this JsonElement root, long productId)
    {
        var storeId = root.GetStoreIdByProductId(productId);
        return root.GetSellerUserIdByStoreId(storeId);
    }

    public static long GetSellerUserIdByStoreOrderId(this JsonElement root, long storeOrderId)
    {
        var storeId = root
            .GetProperty("pedidoTiendas")
            .EnumerateArray()
            .First(order => order.GetProperty("idPedidoTienda").GetInt64() == storeOrderId)
            .GetProperty("idTienda")
            .GetInt64();

        return root.GetSellerUserIdByStoreId(storeId);
    }

    private static long GetSellerUserIdByStoreId(this JsonElement root, long storeId)
    {
        return root
            .GetProperty("tiendas")
            .EnumerateArray()
            .First(store => store.GetProperty("idTienda").GetInt64() == storeId)
            .GetProperty("idUsuario")
            .GetInt64();
    }
}
