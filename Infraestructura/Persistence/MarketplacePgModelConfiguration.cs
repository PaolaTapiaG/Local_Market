using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

internal static class MarketplacePgModelConfiguration
{
    public static void ConfigureMarketplacePortal(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RolPgRegistro>(entity =>
        {
            entity.ToTable("roles");
            entity.HasKey(item => item.IdRol);
            entity.Property(item => item.IdRol).HasColumnName("id_rol");
            entity.Property(item => item.NombreRol).HasColumnName("nombre_rol");
            entity.Property(item => item.Descripcion).HasColumnName("descripcion");
        });

        modelBuilder.Entity<UsuarioPgRegistro>(entity =>
        {
            entity.ToTable("usuarios");
            entity.HasKey(item => item.IdUsuario);
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.Nombres).HasColumnName("nombres");
            entity.Property(item => item.Apellidos).HasColumnName("apellidos");
            entity.Property(item => item.Email).HasColumnName("email");
            entity.Property(item => item.Telefono).HasColumnName("telefono");
            entity.Property(item => item.FotoPerfilUrl).HasColumnName("foto_perfil_url");
            entity.Property(item => item.PasswordHash).HasColumnName("password_hash");
            entity.Property(item => item.Estado).HasColumnName("estado");
            entity.Property(item => item.FechaRegistro).HasColumnName("fecha_registro");
        });
        modelBuilder.Entity<UsuarioRolPgRegistro>(entity =>
        {
            entity.ToTable("usuario_roles");
            entity.HasKey(item => new { item.IdUsuario, item.IdRol });
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.IdRol).HasColumnName("id_rol");
        });
        modelBuilder.Entity<DireccionUsuarioPgRegistro>(entity =>
        {
            entity.ToTable("direcciones_usuario");
            entity.HasKey(item => item.IdDireccion);
            entity.Property(item => item.IdDireccion).HasColumnName("id_direccion");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.Alias).HasColumnName("alias");
            entity.Property(item => item.DireccionTexto).HasColumnName("direccion_texto");
            entity.Property(item => item.Ciudad).HasColumnName("ciudad");
            entity.Property(item => item.Departamento).HasColumnName("departamento");
            entity.Property(item => item.Latitud).HasColumnName("latitud");
            entity.Property(item => item.Longitud).HasColumnName("longitud");
            entity.Property(item => item.EsPrincipal).HasColumnName("es_principal");
        });

        modelBuilder.Entity<TiendaPgRegistro>(entity =>
        {
            entity.ToTable("tiendas");
            entity.HasKey(item => item.IdTienda);
            entity.Property(item => item.IdTienda).HasColumnName("id_tienda");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.NombreTienda).HasColumnName("nombre_tienda");
            entity.Property(item => item.Descripcion).HasColumnName("descripcion");
            entity.Property(item => item.TelefonoContacto).HasColumnName("telefono_contacto");
            entity.Property(item => item.DireccionTexto).HasColumnName("direccion_texto");
            entity.Property(item => item.Ciudad).HasColumnName("ciudad");
            entity.Property(item => item.Departamento).HasColumnName("departamento");
            entity.Property(item => item.Latitud).HasColumnName("latitud");
            entity.Property(item => item.Longitud).HasColumnName("longitud");
            entity.Property(item => item.QrPagoUrl).HasColumnName("qr_pago_url");
            entity.Property(item => item.Estado).HasColumnName("estado");
        });

        modelBuilder.Entity<CategoriaPgRegistro>(entity =>
        {
            entity.ToTable("categorias");
            entity.HasKey(item => item.IdCategoria);
            entity.Property(item => item.IdCategoria).HasColumnName("id_categoria");
            entity.Property(item => item.NombreCategoria).HasColumnName("nombre_categoria");
            entity.Property(item => item.Descripcion).HasColumnName("descripcion");
            entity.Property(item => item.Estado).HasColumnName("estado");
        });

        modelBuilder.Entity<ProductoPgRegistro>(entity =>
        {
            entity.ToTable("productos");
            entity.HasKey(item => item.IdProducto);
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
            entity.Property(item => item.IdTienda).HasColumnName("id_tienda");
            entity.Property(item => item.IdCategoria).HasColumnName("id_categoria");
            entity.Property(item => item.NombreProducto).HasColumnName("nombre_producto");
            entity.Property(item => item.Descripcion).HasColumnName("descripcion");
            entity.Property(item => item.Precio).HasColumnName("precio");
            entity.Property(item => item.Stock).HasColumnName("stock");
            entity.Property(item => item.UnidadMedida).HasColumnName("unidad_medida");
            entity.Property(item => item.EsArtesanal).HasColumnName("es_artesanal");
            entity.Property(item => item.Estado).HasColumnName("estado");
        });

        modelBuilder.Entity<ProductoImagenPgRegistro>(entity =>
        {
            entity.ToTable("producto_imagenes");
            entity.HasKey(item => item.IdImagen);
            entity.Property(item => item.IdImagen).HasColumnName("id_imagen");
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
            entity.Property(item => item.UrlImagen).HasColumnName("url_imagen");
            entity.Property(item => item.EsPrincipal).HasColumnName("es_principal");
        });

        modelBuilder.Entity<CarritoPgRegistro>(entity =>
        {
            entity.ToTable("carritos");
            entity.HasKey(item => item.IdCarrito);
            entity.Property(item => item.IdCarrito).HasColumnName("id_carrito");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.Estado).HasColumnName("estado");
            entity.Property(item => item.FechaCreacion).HasColumnName("fecha_creacion");
        });

        modelBuilder.Entity<CarritoDetallePgRegistro>(entity =>
        {
            entity.ToTable("carrito_detalles");
            entity.HasKey(item => item.IdCarritoDetalle);
            entity.Property(item => item.IdCarritoDetalle).HasColumnName("id_carrito_detalle");
            entity.Property(item => item.IdCarrito).HasColumnName("id_carrito");
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
            entity.Property(item => item.Cantidad).HasColumnName("cantidad");
            entity.Property(item => item.PrecioUnitario).HasColumnName("precio_unitario");
            entity.Property(item => item.Subtotal).HasColumnName("subtotal");
        });

        modelBuilder.ConfigureMarketplaceOrders();
    }
    private static void ConfigureMarketplaceOrders(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PedidoPgRegistro>(entity =>
        {
            entity.ToTable("pedidos");
            entity.HasKey(item => item.IdPedido);
            entity.Property(item => item.IdPedido).HasColumnName("id_pedido");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.Subtotal).HasColumnName("subtotal");
            entity.Property(item => item.CostoEnvio).HasColumnName("costo_envio");
            entity.Property(item => item.Total).HasColumnName("total");
            entity.Property(item => item.EstadoPedido).HasColumnName("estado_pedido");
            entity.Property(item => item.FechaPedido).HasColumnName("fecha_pedido");
        });

        modelBuilder.Entity<PedidoTiendaPgRegistro>(entity =>
        {
            entity.ToTable("pedido_tiendas");
            entity.HasKey(item => item.IdPedidoTienda);
            entity.Property(item => item.IdPedidoTienda).HasColumnName("id_pedido_tienda");
            entity.Property(item => item.IdPedido).HasColumnName("id_pedido");
            entity.Property(item => item.IdTienda).HasColumnName("id_tienda");
            entity.Property(item => item.SubtotalTienda).HasColumnName("subtotal_tienda");
            entity.Property(item => item.EstadoTienda).HasColumnName("estado_tienda");
        });

        modelBuilder.Entity<PedidoDetallePgRegistro>(entity =>
        {
            entity.ToTable("pedido_detalles");
            entity.HasKey(item => item.IdPedidoDetalle);
            entity.Property(item => item.IdPedidoDetalle).HasColumnName("id_pedido_detalle");
            entity.Property(item => item.IdPedidoTienda).HasColumnName("id_pedido_tienda");
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
            entity.Property(item => item.Cantidad).HasColumnName("cantidad");
            entity.Property(item => item.PrecioUnitario).HasColumnName("precio_unitario");
            entity.Property(item => item.Subtotal).HasColumnName("subtotal");
        });

        modelBuilder.Entity<MetodoPagoPgRegistro>(entity =>
        {
            entity.ToTable("metodos_pago");
            entity.HasKey(item => item.IdMetodoPago);
            entity.Property(item => item.IdMetodoPago).HasColumnName("id_metodo_pago");
            entity.Property(item => item.NombreMetodo).HasColumnName("nombre_metodo");
            entity.Property(item => item.Descripcion).HasColumnName("descripcion");
            entity.Property(item => item.Estado).HasColumnName("estado");
        });

        modelBuilder.Entity<PagoPgRegistro>(entity =>
        {
            entity.ToTable("pagos");
            entity.HasKey(item => item.IdPago);
            entity.Property(item => item.IdPago).HasColumnName("id_pago");
            entity.Property(item => item.IdPedido).HasColumnName("id_pedido");
            entity.Property(item => item.IdPedidoTienda).HasColumnName("id_pedido_tienda");
            entity.Property(item => item.IdMetodoPago).HasColumnName("id_metodo_pago");
            entity.Property(item => item.Monto).HasColumnName("monto");
            entity.Property(item => item.Moneda).HasColumnName("moneda");
            entity.Property(item => item.CodigoQr).HasColumnName("codigo_qr");
            entity.Property(item => item.ReferenciaPago).HasColumnName("referencia_pago");
            entity.Property(item => item.EstadoPago).HasColumnName("estado_pago");
            entity.Property(item => item.FechaGenerado).HasColumnName("fecha_generado");
            entity.Property(item => item.FechaConfirmado).HasColumnName("fecha_confirmado");
            entity.Property(item => item.Observacion).HasColumnName("observacion");
            entity.Property(item => item.UrlComprobante).HasColumnName("url_comprobante");
        });

        modelBuilder.ConfigureMarketplaceFeedback();
    }

    private static void ConfigureMarketplaceFeedback(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<EntregaPgRegistro>(entity =>
        {
            entity.ToTable("entregas");
            entity.HasKey(item => item.IdEntrega);
            entity.Property(item => item.IdEntrega).HasColumnName("id_entrega");
            entity.Property(item => item.IdPedidoTienda).HasColumnName("id_pedido_tienda");
            entity.Property(item => item.TipoEntrega).HasColumnName("tipo_entrega");
            entity.Property(item => item.EstadoEntrega).HasColumnName("estado_entrega");
            entity.Property(item => item.DistanciaKm).HasColumnName("distancia_km");
            entity.Property(item => item.CostoEntrega).HasColumnName("costo_entrega");
        });

        modelBuilder.Entity<ResenaPgRegistro>(entity =>
        {
            entity.ToTable("resenas");
            entity.HasKey(item => item.IdResena);
            entity.Property(item => item.IdResena).HasColumnName("id_resena");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
            entity.Property(item => item.IdTienda).HasColumnName("id_tienda");
            entity.Property(item => item.Calificacion).HasColumnName("calificacion");
            entity.Property(item => item.Comentario).HasColumnName("comentario");
            entity.Property(item => item.FechaResena).HasColumnName("fecha_resena");
        });

        modelBuilder.Entity<FavoritoPgRegistro>(entity =>
        {
            entity.ToTable("favoritos");
            entity.HasKey(item => item.IdFavorito);
            entity.Property(item => item.IdFavorito).HasColumnName("id_favorito");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.IdProducto).HasColumnName("id_producto");
        });

        modelBuilder.Entity<SesionUsuarioPgRegistro>(entity =>
        {
            entity.ToTable("sesiones_usuario");
            entity.HasKey(item => item.IdSesion);
            entity.Property(item => item.IdSesion).HasColumnName("id_sesion");
            entity.Property(item => item.IdUsuario).HasColumnName("id_usuario");
            entity.Property(item => item.TokenSesion).HasColumnName("token_sesion");
            entity.Property(item => item.RolActivo).HasColumnName("rol_activo");
            entity.Property(item => item.FechaInicio).HasColumnName("fecha_inicio");
            entity.Property(item => item.FechaExpiracion).HasColumnName("fecha_expiracion");
            entity.Property(item => item.Estado).HasColumnName("estado");
        });
    }
}
