using Api.Controllers;
using Aplication.DTOs;
using Aplication.Services;

namespace Api.Mappers;

public static class ProductPublicationRequestMapper
{
    public static ProductPublicationDraft FromSellerRequest(CrearProductoVendedorRequest request)
    {
        return new ProductPublicationDraft
        {
            PublisherKind = ProductPublisherKind.Seller,
            SellerUserId = request.IdUsuario,
            StoreId = request.IdTienda,
            Name = request.NombreProducto,
            Description = request.Descripcion,
            Price = request.Precio,
            Stock = request.Stock,
            Unit = request.UnidadMedida,
            Category = ProductPublicationDefaults.TextOrDefault(
                request.Categoria,
                ProductPublicationDefaults.DefaultCategory),
            ImageUrl = request.UrlImagen,
            SellerHasStore = request.VendedorConTienda,
            StoreName = request.NombreTienda,
            StoreDescription = request.DescripcionTienda,
            Address = request.DireccionTexto,
            City = request.Ciudad,
            Department = request.Departamento,
            Latitude = request.Latitud,
            Longitude = request.Longitud,
            HomeDelivery = request.EntregaDomicilio,
            StorePickup = request.RecojoEnTienda
        };
    }

    public static ProductPublicationDraft FromAdminRequest(CrearProductoAdminRequest request)
    {
        return new ProductPublicationDraft
        {
            PublisherKind = ProductPublisherKind.Admin,
            Name = request.Nombre,
            Description = request.Descripcion,
            Price = request.Precio,
            Stock = request.Stock,
            Unit = ProductPublicationDefaults.DefaultUnit,
            Category = ProductPublicationDefaults.TextOrDefault(
                request.Categoria,
                ProductPublicationDefaults.DefaultCategory),
            ImageUrl = request.ImagenUrl,
            SellerHasStore = true,
            StoreName = request.NombreNegocioArtesano,
            StoreDescription = request.EspecialidadArtesano,
            Address = ProductPublicationDefaults.DefaultAddress,
            City = ProductPublicationDefaults.DefaultCity,
            Department = ProductPublicationDefaults.DefaultDepartment,
            Latitude = request.Latitud,
            Longitude = request.Longitud,
            HomeDelivery = true,
            StorePickup = true
        };
    }
}
