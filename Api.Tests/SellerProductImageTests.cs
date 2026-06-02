using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace Api.Tests;

public sealed class SellerProductImageTests(MarketplaceApiFactory factory) : IClassFixture<MarketplaceApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task SubirImagenProductoVendedor_WhenPngIsValid_ShouldReturnPublicUrl()
    {
        using var content = new MultipartFormDataContent();
        var image = new ByteArrayContent(ValidPngBytes());
        image.Headers.ContentType = MediaTypeHeaderValue.Parse("image/png");
        content.Add(image, "archivo", "producto.png");

        var response = await _client.PostAsync("/api/portal/vendedor/productos/imagen", content);
        await response.ShouldBeSuccessAsync();

        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.StartsWith("/productos/uploads/", json.RootElement.GetProperty("urlImagen").GetString());
    }

    [Fact]
    public async Task SubirImagenQrVendedor_WhenContentTypeIsMissing_ShouldInferImageFromBytes()
    {
        using var content = new MultipartFormDataContent();
        var image = new ByteArrayContent(ValidPngBytes());
        content.Add(image, "archivo", "qr-local.png");

        var response = await _client.PostAsync("/api/portal/vendedor/qr-pago/imagen", content);
        await response.ShouldBeSuccessAsync();

        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.StartsWith("/productos/uploads/", json.RootElement.GetProperty("urlImagen").GetString());
    }

    [Fact]
    public async Task SubirImagenQrVendedor_WhenPathAndContentTypeAreMissing_ShouldInferImageFromBytes()
    {
        using var content = new MultipartFormDataContent();
        var image = new ByteArrayContent(ValidPngBytes());
        content.Add(image, "archivo", "qr-local");

        var response = await _client.PostAsync("/api/portal/vendedor/qr-pago/imagen", content);
        await response.ShouldBeSuccessAsync();

        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.EndsWith(".png", json.RootElement.GetProperty("urlImagen").GetString());
    }

    [Fact]
    public async Task SubirImagenProductoVendedor_WhenMultipartHasNoFile_ShouldReturnBadRequest()
    {
        using var content = new MultipartFormDataContent();

        var response = await _client.PostAsync("/api/portal/vendedor/productos/imagen", content);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task SubirImagenQrVendedor_WhenPngIsIncomplete_ShouldReturnBadRequest()
    {
        using var content = new MultipartFormDataContent();
        var image = new ByteArrayContent([137, 80, 78, 71, 13, 10, 26, 10]);
        image.Headers.ContentType = MediaTypeHeaderValue.Parse("image/png");
        content.Add(image, "archivo", "qr-local.png");

        var response = await _client.PostAsync("/api/portal/vendedor/qr-pago/imagen", content);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task CrearProductoVendedor_WhenDataUrlArrives_ShouldStoreDefaultImage()
    {
        using var portal = await _client.GetPortalSummaryAsync();
        var store = portal.RootElement.GetProperty("tiendas").EnumerateArray().First();

        var response = await _client.PostAsJsonAsync(
            "/api/portal/vendedor/productos",
            new
            {
                idUsuario = store.GetProperty("idUsuario").GetInt64(),
                idTienda = store.GetProperty("idTienda").GetInt64(),
                nombreProducto = $"Imagen protegida {Guid.NewGuid():N}"[..30],
                descripcion = "Producto con imagen pesada enviada por error.",
                precio = 20m,
                stock = 3,
                unidadMedida = "unidad",
                categoria = "Textiles",
                urlImagen = "data:image/png;base64,AAAA",
                vendedorConTienda = true,
                nombreTienda = store.GetProperty("nombreTienda").GetString(),
                direccionTexto = store.GetProperty("direccionTexto").GetString(),
                ciudad = store.GetProperty("ciudad").GetString(),
                departamento = store.GetProperty("departamento").GetString(),
                latitud = store.GetProperty("latitud").GetDecimal(),
                longitud = store.GetProperty("longitud").GetDecimal(),
                entregaDomicilio = true,
                recojoEnTienda = true
            });
        await response.ShouldBeSuccessAsync();

        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("/productos/sin-imagen.svg", json.RootElement.GetProperty("urlImagen").GetString());
    }

    private static byte[] ValidPngBytes()
    {
        return Convert.FromBase64String(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=");
    }
}
