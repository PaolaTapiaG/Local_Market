using Api.Mappers;using Aplication.Services;using Infraestructura.Persistence;using Microsoft.AspNetCore.Mvc;using Microsoft.EntityFrameworkCore;using System.Security.Cryptography;using System.Text;

namespace Api.Controllers;

[ApiController][Route("api/portal")]public sealed class PortalController(MarketplacePgDbContext dbContext,IProductPublicationService productPublicationService) : ControllerBase{[HttpGet("resumen")]public async Task<ActionResult> ObtenerResumen(CancellationToken cancellationToken){var response = new PortalResumenResponse(await dbContext.Roles.AsNoTracking().OrderBy(item => item.IdRol).ToArrayAsync(cancellationToken),await dbContext.Usuarios.AsNoTracking().OrderBy(item => item.IdUsuario).ToArrayAsync(cancellationToken),await dbContext.UsuarioRoles.AsNoTracking().ToArrayAsync(cancellationToken),await dbContext.DireccionesUsuario.AsNoTracking().OrderBy(item => item.IdDireccion).ToArrayAsync(cancellationToken),await dbContext.Tiendas.AsNoTracking().OrderBy(item => item.IdTienda).ToArrayAsync(cancellationToken),await dbContext.Categorias.AsNoTracking().OrderBy(item => item.IdCategoria).ToArrayAsync(cancellationToken),await dbContext.Productos.AsNoTracking().OrderBy(item => item.IdProducto).ToArrayAsync(cancellationToken),await dbContext.ProductoImagenes.AsNoTracking().OrderBy(item => item.IdImagen).ToArrayAsync(cancellationToken),await dbContext.Carritos.AsNoTracking().OrderByDescending(item => item.FechaCreacion).ToArrayAsync(cancellationToken),await dbContext.CarritoDetalles.AsNoTracking().OrderBy(item => item.IdCarritoDetalle).ToArrayAsync(cancellationToken),await dbContext.Pedidos.AsNoTracking().OrderByDescending(item => item.FechaPedido).ToArrayAsync(cancellationToken),await dbContext.PedidoTiendas.AsNoTracking().OrderBy(item => item.IdPedidoTienda).ToArrayAsync(cancellationToken),await dbContext.PedidoDetalles.AsNoTracking().OrderBy(item => item.IdPedidoDetalle).ToArrayAsync(cancellationToken),await dbContext.MetodosPago.AsNoTracking().OrderBy(item => item.IdMetodoPago).ToArrayAsync(cancellationToken),await dbContext.Pagos.AsNoTracking().OrderByDescending(item => item.FechaGenerado).ToArrayAsync(cancellationToken),await dbContext.Entregas.AsNoTracking().OrderBy(item => item.IdEntrega).ToArrayAsync(cancellationToken),await dbContext.Resenas.AsNoTracking().OrderByDescending(item => item.IdResena).ToArrayAsync(cancellationToken),await dbContext.Favoritos.AsNoTracking().OrderByDescending(item => item.IdFavorito).ToArrayAsync(cancellationToken));

    return Ok(response);
}

[HttpPost("vendedor/productos")]
public async Task<ActionResult<CrearProductoVendedorResponse>> CrearProductoVendedor(
    [FromBody] CrearProductoVendedorRequest request,
    CancellationToken cancellationToken)
{
    try
    {
        var result = await productPublicationService.PublishAsync(
            ProductPublicationRequestMapper.FromSellerRequest(request),
            cancellationToken);

        return Created(
            "/api/portal/resumen",
            new CrearProductoVendedorResponse(
                result.ProductId,
                result.StoreId,
                result.CategoryId,
                result.ImageUrl));
    }
    catch (ProductPublicationValidationException exception)
    {
        return BadRequest(string.Join(" ", exception.Errors));
    }
}

[HttpPut("vendedor/perfil")]
public async Task<ActionResult<TiendaPgRegistro>> GuardarPerfilVendedor(
    [FromBody] GuardarPerfilVendedorRequest request,
    CancellationToken cancellationToken)
{
    if (request.IdUsuario <= 0)
    {
        return BadRequest("El vendedor es obligatorio.");
    }

    var store = request.IdTienda is null
        ? null
        : await dbContext.Tiendas.FirstOrDefaultAsync(
            item => item.IdTienda == request.IdTienda.Value && item.IdUsuario == request.IdUsuario,
            cancellationToken);

    if (store is null)
    {
        store = await dbContext.Tiendas.FirstOrDefaultAsync(
            item => item.IdUsuario == request.IdUsuario,
            cancellationToken);
    }

    if (store is null)
    {
        store = new TiendaPgRegistro
        {
            IdUsuario = request.IdUsuario,
            Estado = "ACTIVA"
        };
        dbContext.Tiendas.Add(store);
    }

    store.NombreTienda = request.VendedorConTienda
        ? EmptyToDefault(request.NombreTienda, "Nueva tienda artesanal")
        : "Vendedor independiente";
    store.Descripcion = BuildSellerProfileDescription(request);
    store.DireccionTexto = EmptyToDefault(request.DireccionTexto, "Zona no registrada");
    store.Ciudad = EmptyToDefault(request.Ciudad, "Tarija");
    store.Departamento = EmptyToDefault(request.Departamento, "Tarija");
    store.Latitud = request.Latitud ?? -21.5355m;
    store.Longitud = request.Longitud ?? -64.7296m;
    store.Estado = "ACTIVA";

    await dbContext.SaveChangesAsync(cancellationToken);
    return Ok(store);
}

[HttpPut("usuarios/{idUsuario:long}/perfil")]
public async Task<ActionResult<UsuarioPgRegistro>> GuardarPerfilUsuario(
    long idUsuario,
    [FromBody] GuardarPerfilUsuarioRequest request,
    CancellationToken cancellationToken)
{
    if (idUsuario != request.IdUsuario)
    {
        return BadRequest("El usuario de la ruta no coincide con el perfil enviado.");
    }

    var user = await dbContext.Usuarios.FirstOrDefaultAsync(
        item => item.IdUsuario == idUsuario,
        cancellationToken);
    if (user is null)
    {
        return NotFound("No se encontro el usuario.");
    }

    if (string.IsNullOrWhiteSpace(request.Nombres))
    {
        return BadRequest("El nombre es obligatorio.");
    }

    if (string.IsNullOrWhiteSpace(request.Email))
    {
        return BadRequest("El correo es obligatorio.");
    }

    var email = request.Email.Trim().ToLowerInvariant();
    var emailAlreadyUsed = await dbContext.Usuarios.AnyAsync(
        item => item.IdUsuario != idUsuario && item.Email.ToLower() == email,
        cancellationToken);
    if (emailAlreadyUsed)
    {
        return BadRequest("Ya existe otro usuario con ese correo.");
    }

    user.Nombres = request.Nombres.Trim();
    user.Apellidos = EmptyToNull(request.Apellidos);
    user.Email = email;
    user.Telefono = EmptyToNull(request.Telefono);
    user.FotoPerfilUrl = EmptyToNull(request.FotoPerfilUrl);

    await dbContext.SaveChangesAsync(cancellationToken);
    return Ok(user);
}

[HttpPost("comprador/pedidos")]
public async Task<ActionResult<CrearPedidoCompradorResponse>> CrearPedidoComprador(
    [FromBody] CrearPedidoCompradorRequest request,
    CancellationToken cancellationToken)
{
    try
    {
        var result = await CrearPedidoDesdeCarritoAsync(
            new CrearPedidoCarritoCompradorRequest(
                request.IdUsuario,
                request.TipoEntrega,
                request.DistanciaKm,
                request.IdMetodoPago,
                new[] { new CarritoProductoRequest(request.IdProducto, request.Cantidad) }),
            cancellationToken);

        return Ok(new CrearPedidoCompradorResponse(
            result.IdPedido,
            result.PedidosTienda.FirstOrDefault()?.IdPedidoTienda ?? 0,
            result.Subtotal,
            result.CostoEnvio,
            result.Total,
            result.MetodoPago,
            result.ReferenciaPago,
            result.QrDataUrl,
            result.ComprobanteUrl,
            result.Mensaje));
    }
    catch (KeyNotFoundException exception)
    {
        return NotFound(exception.Message);
    }
    catch (InvalidOperationException exception)
    {
        return BadRequest(exception.Message);
    }
}

[HttpPost("comprador/carrito/checkout")]
public async Task<ActionResult<CrearPedidoCarritoCompradorResponse>> CrearPedidoCarritoComprador(
    [FromBody] CrearPedidoCarritoCompradorRequest request,
    CancellationToken cancellationToken)
{
    try
    {
        return Ok(await CrearPedidoDesdeCarritoAsync(request, cancellationToken));
    }
    catch (KeyNotFoundException exception)
    {
        return NotFound(exception.Message);
    }
    catch (InvalidOperationException exception)
    {
        return BadRequest(exception.Message);
    }
}

[HttpPut("comprador/pedidos/{idPedidoTienda:long}/confirmar-entrega")]
public async Task<ActionResult<ConfirmarEntregaResponse>> ConfirmarEntregaComprador(
    long idPedidoTienda,
    [FromBody] ConfirmarEntregaRequest request,
    CancellationToken cancellationToken)
{
    var storeOrder = await dbContext.PedidoTiendas.FirstOrDefaultAsync(
        item => item.IdPedidoTienda == idPedidoTienda,
        cancellationToken);
    if (storeOrder is null)
    {
        return NotFound("No se encontro el pedido de tienda.");
    }

    var order = await dbContext.Pedidos.FirstOrDefaultAsync(
        item => item.IdPedido == storeOrder.IdPedido && item.IdUsuario == request.IdUsuario,
        cancellationToken);
    if (order is null)
    {
        return BadRequest("El pedido no pertenece al comprador actual.");
    }

    var delivery = await dbContext.Entregas.FirstOrDefaultAsync(
        item => item.IdPedidoTienda == idPedidoTienda,
        cancellationToken);
    if (delivery is null)
    {
        return BadRequest("El pedido no tiene registro de entrega.");
    }

    var newDeliveryState = "ENTREGADO";
    delivery.EstadoEntrega = newDeliveryState;
    storeOrder.EstadoTienda = "ENTREGADO";
    order.EstadoPedido = "ENTREGADO";

    var payment = await dbContext.Pagos.FirstOrDefaultAsync(
        item => item.IdPedido == order.IdPedido,
        cancellationToken);
    if (payment is not null)
    {
        payment.EstadoPago = "APROBADO";
        payment.FechaConfirmado = DateTime.UtcNow;
    }

    await dbContext.SaveChangesAsync(cancellationToken);

    return Ok(new ConfirmarEntregaResponse(
        order.IdPedido,
        storeOrder.IdPedidoTienda,
        newDeliveryState,
        payment?.EstadoPago ?? "SIN_PAGO",
        delivery.TipoEntrega == "RECOJO_EN_TIENDA"
            ? "Producto marcado como recogido por el comprador."
            : "Producto marcado como entregado por el comprador."));
}

[HttpPost("comprador/favoritos")]
public async Task<ActionResult<FavoritoPgRegistro>> GuardarFavoritoComprador(
    [FromBody] FavoritoCompradorRequest request,
    CancellationToken cancellationToken)
{
    if (request.IdUsuario <= 0 || request.IdProducto <= 0)
    {
        return BadRequest("El comprador y el producto son obligatorios.");
    }

    var productExists = await dbContext.Productos.AnyAsync(
        item => item.IdProducto == request.IdProducto,
        cancellationToken);
    if (!productExists)
    {
        return NotFound("No se encontro el producto.");
    }

    var favorite = await dbContext.Favoritos.FirstOrDefaultAsync(
        item => item.IdUsuario == request.IdUsuario && item.IdProducto == request.IdProducto,
        cancellationToken);
    if (favorite is not null)
    {
        return Ok(favorite);
    }

    favorite = new FavoritoPgRegistro
    {
        IdUsuario = request.IdUsuario,
        IdProducto = request.IdProducto
    };
    dbContext.Favoritos.Add(favorite);
    await dbContext.SaveChangesAsync(cancellationToken);

    return Ok(favorite);
}

[HttpDelete("comprador/favoritos")]
public async Task<IActionResult> EliminarFavoritoComprador(
    [FromQuery] long idUsuario,
    [FromQuery] long idProducto,
    CancellationToken cancellationToken)
{
    var favorite = await dbContext.Favoritos.FirstOrDefaultAsync(
        item => item.IdUsuario == idUsuario && item.IdProducto == idProducto,
        cancellationToken);

    if (favorite is null)
    {
        return NoContent();
    }

    dbContext.Favoritos.Remove(favorite);
    await dbContext.SaveChangesAsync(cancellationToken);
    return NoContent();
}

[HttpPost("comprador/resenas")]
public async Task<ActionResult<ResenaPgRegistro>> CrearResenaComprador(
    [FromBody] CrearResenaCompradorRequest request,
    CancellationToken cancellationToken)
{
    if (request.IdUsuario <= 0)
    {
        return BadRequest("El comprador es obligatorio.");
    }

    if (request.IdProducto is null && request.IdTienda is null)
    {
        return BadRequest("Selecciona un producto o una tienda para calificar.");
    }

    if (request.Calificacion is < 1 or > 5)
    {
        return BadRequest("La calificacion debe estar entre 1 y 5.");
    }

    var userExists = await dbContext.Usuarios.AnyAsync(
        item => item.IdUsuario == request.IdUsuario && item.Estado == "ACTIVO",
        cancellationToken);
    if (!userExists)
    {
        return NotFound("No se encontro el comprador activo.");
    }

    if (request.IdProducto is not null)
    {
        var productExists = await dbContext.Productos.AnyAsync(
            item => item.IdProducto == request.IdProducto.Value,
            cancellationToken);
        if (!productExists)
        {
            return NotFound("No se encontro el producto a calificar.");
        }
    }

    if (request.IdTienda is not null)
    {
        var storeExists = await dbContext.Tiendas.AnyAsync(
            item => item.IdTienda == request.IdTienda.Value,
            cancellationToken);
        if (!storeExists)
        {
            return NotFound("No se encontro el vendedor a calificar.");
        }
    }

    var review = new ResenaPgRegistro
    {
        IdUsuario = request.IdUsuario,
        IdProducto = request.IdProducto,
        IdTienda = request.IdTienda,
        Calificacion = request.Calificacion,
        Comentario = EmptyToNull(request.Comentario),
        FechaResena = DateTime.UtcNow
    };

    dbContext.Resenas.Add(review);
    await dbContext.SaveChangesAsync(cancellationToken);
    return Ok(review);
}

[HttpPut("vendedor/pagos/{idPago:long}/confirmar")]
public async Task<ActionResult<ConfirmarPagoVendedorResponse>> ConfirmarPagoVendedor(
    long idPago,
    [FromBody] ConfirmarPagoVendedorRequest request,
    CancellationToken cancellationToken)
{
    if (request.IdUsuario <= 0)
    {
        return BadRequest("El vendedor es obligatorio.");
    }

    var payment = await dbContext.Pagos.FirstOrDefaultAsync(
        item => item.IdPago == idPago,
        cancellationToken);
    if (payment is null)
    {
        return NotFound("No se encontro el pago.");
    }

    var method = await dbContext.MetodosPago.FirstOrDefaultAsync(
        item => item.IdMetodoPago == payment.IdMetodoPago,
        cancellationToken);
    if (method is null || !IsQrPayment(method.NombreMetodo))
    {
        return BadRequest("Solo los pagos por QR local se confirman desde el panel del vendedor.");
    }

    var order = await dbContext.Pedidos.FirstOrDefaultAsync(
        item => item.IdPedido == payment.IdPedido,
        cancellationToken);
    if (order is null)
    {
        return BadRequest("El pago no tiene un pedido asociado.");
    }

    var sellerStoreIds = await dbContext.Tiendas
        .Where(item => item.IdUsuario == request.IdUsuario)
        .Select(item => item.IdTienda)
        .ToArrayAsync(cancellationToken);
    if (sellerStoreIds.Length == 0)
    {
        return BadRequest("El usuario no tiene tienda registrada.");
    }

    var storeOrders = await dbContext.PedidoTiendas
        .Where(item => item.IdPedido == order.IdPedido)
        .ToArrayAsync(cancellationToken);
    if (!storeOrders.Any(item => sellerStoreIds.Contains(item.IdTienda)))
    {
        return BadRequest("El pedido no pertenece al vendedor actual.");
    }

    payment.EstadoPago = "APROBADO";
    payment.FechaConfirmado = DateTime.UtcNow;
    payment.Observacion = EmptyToDefault(
        request.Observacion,
        $"Pago QR local confirmado por vendedor #{request.IdUsuario}.");
    order.EstadoPedido = "PAGADO";

    foreach (var storeOrder in storeOrders)
    {
        if (storeOrder.EstadoTienda == "PENDIENTE")
        {
            storeOrder.EstadoTienda = "ACEPTADO";
        }
    }

    await dbContext.SaveChangesAsync(cancellationToken);

    return Ok(new ConfirmarPagoVendedorResponse(
        payment.IdPago,
        order.IdPedido,
        payment.EstadoPago,
        order.EstadoPedido,
        payment.FechaConfirmado,
        "Pago QR confirmado. El comprador ya vera el pedido como pagado."));
}

private async Task<CrearPedidoCarritoCompradorResponse> CrearPedidoDesdeCarritoAsync(
    CrearPedidoCarritoCompradorRequest request,
    CancellationToken cancellationToken)
{
    if (request.IdUsuario <= 0)
    {
        throw new InvalidOperationException("El comprador es obligatorio.");
    }

    var cartItems = request.Items
        .Where(item => item.IdProducto > 0 && item.Cantidad > 0)
        .GroupBy(item => item.IdProducto)
        .Select(group => new CarritoProductoRequest(group.Key, group.Sum(item => item.Cantidad)))
        .ToArray();

    if (cartItems.Length == 0)
    {
        throw new InvalidOperationException("El carrito no tiene productos validos.");
    }

    var userExists = await dbContext.Usuarios.AnyAsync(
        item => item.IdUsuario == request.IdUsuario && item.Estado == "ACTIVO",
        cancellationToken);
    if (!userExists)
    {
        throw new KeyNotFoundException("No se encontro el comprador activo.");
    }

    var productIds = cartItems.Select(item => item.IdProducto).ToArray();
    var products = await dbContext.Productos
        .Where(item => productIds.Contains(item.IdProducto))
        .ToArrayAsync(cancellationToken);

    if (products.Length != cartItems.Length)
    {
        throw new KeyNotFoundException("Uno o mas productos del carrito no existen.");
    }

    var storeIds = products.Select(product => product.IdTienda).Distinct().ToArray();
    var stores = await dbContext.Tiendas
        .Where(item => storeIds.Contains(item.IdTienda))
        .ToArrayAsync(cancellationToken);

    var productById = products.ToDictionary(item => item.IdProducto);
    foreach (var item in cartItems)
    {
        var product = productById[item.IdProducto];
        if (product.Estado != "DISPONIBLE")
        {
            throw new InvalidOperationException($"El producto {product.NombreProducto} no esta disponible.");
        }

        if (product.Stock < item.Cantidad)
        {
            throw new InvalidOperationException($"No hay stock suficiente de {product.NombreProducto}.");
        }
    }

    if (products.Any(product => stores.All(store => store.IdTienda != product.IdTienda)))
    {
        throw new InvalidOperationException("Uno o mas productos no tienen tienda asociada.");
    }

    var paymentMethod = await GetPaymentMethodAsync(request.IdMetodoPago, cancellationToken);
    var subtotal = cartItems.Sum(item => productById[item.IdProducto].Precio * item.Cantidad);
    var tipoEntrega = NormalizeDeliveryType(request.TipoEntrega);
    var deliveryCost = tipoEntrega == "RECOJO_EN_TIENDA"
        ? 0
        : Math.Round(Math.Max(5, (request.DistanciaKm ?? 0) * 1.8m + 4), 2);
    var total = subtotal + deliveryCost;
    var now = DateTime.UtcNow;
    var isCashPayment = IsCashPayment(paymentMethod.NombreMetodo);

    var cart = new CarritoPgRegistro
    {
        IdUsuario = request.IdUsuario,
        Estado = "CERRADO",
        FechaCreacion = now
    };
    dbContext.Carritos.Add(cart);
    await dbContext.SaveChangesAsync(cancellationToken);

    dbContext.CarritoDetalles.AddRange(cartItems.Select(item =>
    {
        var product = productById[item.IdProducto];
        return new CarritoDetallePgRegistro
        {
            IdCarrito = cart.IdCarrito,
            IdProducto = product.IdProducto,
            Cantidad = item.Cantidad,
            PrecioUnitario = product.Precio,
            Subtotal = product.Precio * item.Cantidad
        };
    }));

    var order = new PedidoPgRegistro
    {
        IdUsuario = request.IdUsuario,
        Subtotal = subtotal,
        CostoEnvio = deliveryCost,
        Total = total,
        EstadoPedido = isCashPayment ? "PENDIENTE" : "ESPERANDO_PAGO",
        FechaPedido = now
    };
    dbContext.Pedidos.Add(order);
    await dbContext.SaveChangesAsync(cancellationToken);

    var storeOrderResponses = new List<PedidoTiendaCarritoResponse>();
    foreach (var storeGroup in cartItems.GroupBy(item => productById[item.IdProducto].IdTienda))
    {
        var storeSubtotal = storeGroup.Sum(item => productById[item.IdProducto].Precio * item.Cantidad);
        var storeOrder = new PedidoTiendaPgRegistro
        {
            IdPedido = order.IdPedido,
            IdTienda = storeGroup.Key,
            SubtotalTienda = storeSubtotal,
            EstadoTienda = "PENDIENTE"
        };
        dbContext.PedidoTiendas.Add(storeOrder);
        await dbContext.SaveChangesAsync(cancellationToken);

        foreach (var item in storeGroup)
        {
            var product = productById[item.IdProducto];
            dbContext.PedidoDetalles.Add(new PedidoDetallePgRegistro
            {
                IdPedidoTienda = storeOrder.IdPedidoTienda,
                IdProducto = product.IdProducto,
                Cantidad = item.Cantidad,
                PrecioUnitario = product.Precio,
                Subtotal = product.Precio * item.Cantidad
            });

            product.Stock -= item.Cantidad;
            product.Estado = product.Stock > 0 ? "DISPONIBLE" : "AGOTADO";
        }

        dbContext.Entregas.Add(new EntregaPgRegistro
        {
            IdPedidoTienda = storeOrder.IdPedidoTienda,
            TipoEntrega = tipoEntrega,
            EstadoEntrega = "PENDIENTE",
            DistanciaKm = request.DistanciaKm,
            CostoEntrega = storeSubtotal <= 0 || subtotal <= 0
                ? 0
                : Math.Round(deliveryCost * (storeSubtotal / subtotal), 2)
        });

        storeOrderResponses.Add(new PedidoTiendaCarritoResponse(
            storeOrder.IdPedidoTienda,
            storeOrder.IdTienda,
            storeSubtotal));
    }

    var paymentReference = BuildPaymentReference(paymentMethod.NombreMetodo, order.IdPedido);
    var qrDataUrl = IsQrPayment(paymentMethod.NombreMetodo)
        ? BuildLocalQrDataUrl(paymentReference, total, paymentMethod.NombreMetodo)
        : null;

    dbContext.Pagos.Add(new PagoPgRegistro
    {
        IdPedido = order.IdPedido,
        IdMetodoPago = paymentMethod.IdMetodoPago,
        Monto = total,
        Moneda = "BOB",
        CodigoQr = qrDataUrl,
        ReferenciaPago = paymentReference,
        EstadoPago = "PENDIENTE",
        FechaGenerado = now,
        Observacion = isCashPayment
            ? "Pago en efectivo pendiente de confirmacion contra entrega."
            : "Pago QR local pendiente de confirmacion."
    });

    await dbContext.SaveChangesAsync(cancellationToken);

    return new CrearPedidoCarritoCompradorResponse(
        cart.IdCarrito,
        order.IdPedido,
        storeOrderResponses,
        cartItems.Select(item =>
        {
            var product = productById[item.IdProducto];
            return new PedidoCarritoDetalleResponse(
                product.IdProducto,
                product.NombreProducto,
                item.Cantidad,
                product.Precio,
                product.Precio * item.Cantidad);
        }).ToArray(),
        subtotal,
        deliveryCost,
        total,
        paymentMethod.NombreMetodo,
        paymentReference,
        qrDataUrl,
        BuildReceiptUrl(paymentReference),
        isCashPayment
            ? "Pedido registrado. El pago se confirmara en efectivo al recibir o recoger el producto."
            : "Pedido registrado. Escanea el QR local y conserva el comprobante.");
}

private async Task<MetodoPagoPgRegistro> GetPaymentMethodAsync(long? paymentMethodId, CancellationToken cancellationToken)
{
    if (paymentMethodId is not null)
    {
        var selectedPaymentMethod = await dbContext.MetodosPago.FirstOrDefaultAsync(
            item => item.IdMetodoPago == paymentMethodId.Value && item.Estado == "ACTIVO",
            cancellationToken);
        if (selectedPaymentMethod is not null)
        {
            return selectedPaymentMethod;
        }
    }

    var defaultPaymentMethod = await dbContext.MetodosPago.FirstOrDefaultAsync(
        item => item.NombreMetodo == "QR LOCAL" && item.Estado == "ACTIVO",
        cancellationToken);
    if (defaultPaymentMethod is not null)
    {
        return defaultPaymentMethod;
    }

    defaultPaymentMethod = new MetodoPagoPgRegistro
    {
        NombreMetodo = "QR LOCAL",
        Descripcion = "Metodo de pago local mediante codigo QR.",
        Estado = "ACTIVO"
    };

    dbContext.MetodosPago.Add(defaultPaymentMethod);
    await dbContext.SaveChangesAsync(cancellationToken);
    return defaultPaymentMethod;
}

private string BuildReceiptUrl(string reference)
{
    var encodedReference = Uri.EscapeDataString(reference);
    return $"{Request.Scheme}://{Request.Host}/api/pagos/qr-local/comprobante?referencia={encodedReference}";
}

private static string NormalizeDeliveryType(string? deliveryType)
{
    return string.Equals(deliveryType, "RECOJO_EN_TIENDA", StringComparison.OrdinalIgnoreCase)
        || string.Equals(deliveryType, "recojo", StringComparison.OrdinalIgnoreCase)
        || string.Equals(deliveryType, "pickup", StringComparison.OrdinalIgnoreCase)
        ? "RECOJO_EN_TIENDA"
        : "DELIVERY";
}

private static string BuildPaymentReference(string paymentMethod, long orderId)
{
    var prefix = IsCashPayment(paymentMethod) ? "EFECTIVO" : "QR-LOCAL";
    return $"{prefix}-{DateTime.UtcNow:yyyyMMddHHmmss}-{orderId}";
}

private static bool IsQrPayment(string paymentMethod)
{
    return paymentMethod.Contains("QR", StringComparison.OrdinalIgnoreCase);
}

private static bool IsCashPayment(string paymentMethod)
{
    return paymentMethod.Contains("EFECTIVO", StringComparison.OrdinalIgnoreCase);
}

private static string EmptyToDefault(string? value, string defaultValue)
{
    return string.IsNullOrWhiteSpace(value) ? defaultValue : value.Trim();
}

private static string? EmptyToNull(string? value)
{
    return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

private static string BuildSellerProfileDescription(ISellerProfileRequest request)
{
    var parts = new[]
        {
            request.DescripcionTienda,
            request.HorariosEntrega is null ? null : $"Horarios: {request.HorariosEntrega}",
            request.TiposPagoAceptados is null ? null : $"Pagos aceptados: {request.TiposPagoAceptados}",
            request.EntregaDomicilio ? "Entrega a domicilio" : null,
            request.RecojoEnTienda ? "Recojo coordinado con el vendedor" : null
        }
        .Where(part => !string.IsNullOrWhiteSpace(part));

    return string.Join(" | ", parts);
}

private static string BuildLocalQrDataUrl(string reference, decimal total, string paymentMethod)
{
    const int size = 29;
    const int module = 7;
    var payload = $"{reference}|{total:N2}|{paymentMethod}";
    var hash = SHA256.HashData(Encoding.UTF8.GetBytes(payload));
    var blocks = new StringBuilder();

    for (var row = 0; row < size; row++)
    {
        for (var column = 0; column < size; column++)
        {
            var finder = IsFinder(row, column, 0, 0)
                || IsFinder(row, column, 0, size - 7)
                || IsFinder(row, column, size - 7, 0);
            var index = (row * size + column) % hash.Length;
            var filled = finder || hash[index] % 3 == 0 || (row + column + hash[index]) % 11 == 0;

            if (filled)
            {
                blocks.Append($"""<rect x="{28 + column * module}" y="{76 + row * module}" width="{module}" height="{module}" fill="#111111"/>""");
            }
        }
    }

    var svg = $"""
        <svg xmlns="http://www.w3.org/2000/svg" width="260" height="320" viewBox="0 0 260 320">
          <rect width="260" height="320" rx="18" fill="#fbf5e8"/>
          <text x="130" y="36" text-anchor="middle" font-size="28" font-family="Georgia, serif" font-weight="700" fill="#33411f">Pago local</text>
          <path d="M52 52h28M180 52h28" stroke="#c85025" stroke-width="3"/>
          <text x="130" y="59" text-anchor="middle" font-size="16" font-family="Arial, sans-serif" font-weight="700" fill="#cf5a2f">QR simulado</text>
          <rect x="17" y="68" width="226" height="226" rx="14" fill="#fffdf8" stroke="#f0dfc6" stroke-width="4"/>
          {blocks}
          <circle cx="59" cy="302" r="16" fill="#5a632d"/>
          <path d="M51 302h16M53 296h12l2 6H51l2-6ZM54 302v8M64 302v8M50 310h18" stroke="#fff8e8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="87" y="310" font-size="22" font-family="Arial, sans-serif" font-weight="700" fill="#33411f">Mercado Local</text>
        </svg>
        """;

    return $"data:image/svg+xml;base64,{Convert.ToBase64String(Encoding.UTF8.GetBytes(svg))}";
}

private static bool IsFinder(int row, int column, int startRow, int startColumn)
{
    var localRow = row - startRow;
    var localColumn = column - startColumn;
    if (localRow is < 0 or > 6 || localColumn is < 0 or > 6)
    {
        return false;
    }

    var border = localRow is 0 or 6 || localColumn is 0 or 6;
    var center = localRow is >= 2 and <= 4 && localColumn is >= 2 and <= 4;
    return border || center;
}

}

public interface ISellerProfileRequest{bool VendedorConTienda { get; }string? NombreTienda { get; }string? DescripcionTienda { get; }string? DireccionTexto { get; }string? Ciudad { get; }string? Departamento { get; }decimal? Latitud { get; }decimal? Longitud { get; }string? HorariosEntrega { get; }string? TiposPagoAceptados { get; }bool EntregaDomicilio { get; }bool RecojoEnTienda { get; }}

public sealed record PortalResumenResponse(IReadOnlyCollection Roles,IReadOnlyCollection Usuarios,IReadOnlyCollection UsuarioRoles,IReadOnlyCollection DireccionesUsuario,IReadOnlyCollection Tiendas,IReadOnlyCollection Categorias,IReadOnlyCollection Productos,IReadOnlyCollection ProductoImagenes,IReadOnlyCollection Carritos,IReadOnlyCollection CarritoDetalles,IReadOnlyCollection Pedidos,IReadOnlyCollection PedidoTiendas,IReadOnlyCollection PedidoDetalles,IReadOnlyCollection MetodosPago,IReadOnlyCollection Pagos,IReadOnlyCollection Entregas,IReadOnlyCollection Resenas,IReadOnlyCollection Favoritos);

public sealed record CrearProductoVendedorRequest(long IdUsuario,long? IdTienda,string NombreProducto,string? Descripcion,decimal Precio,int Stock,string? UnidadMedida,string? Categoria,string? UrlImagen,bool VendedorConTienda,string? NombreTienda,string? DescripcionTienda,string? DireccionTexto,string? Ciudad,string? Departamento,decimal? Latitud,decimal? Longitud,string? HorariosEntrega,string? TiposPagoAceptados,bool EntregaDomicilio,bool RecojoEnTienda) : ISellerProfileRequest;

public sealed record GuardarPerfilVendedorRequest(long IdUsuario,long? IdTienda,bool VendedorConTienda,string? NombreTienda,string? DescripcionTienda,string? DireccionTexto,string? Ciudad,string? Departamento,decimal? Latitud,decimal? Longitud,string? HorariosEntrega,string? TiposPagoAceptados,bool EntregaDomicilio,bool RecojoEnTienda) : ISellerProfileRequest;

public sealed record GuardarPerfilUsuarioRequest(long IdUsuario,string Nombres,string? Apellidos,string Email,string? Telefono,string? FotoPerfilUrl);

public sealed record CrearPedidoCompradorRequest(long IdUsuario,long IdProducto,int Cantidad,string TipoEntrega,decimal? DistanciaKm,long? IdMetodoPago);

public sealed record CrearPedidoCompradorResponse(long IdPedido,long IdPedidoTienda,decimal Subtotal,decimal CostoEnvio,decimal Total,string MetodoPago,string ReferenciaPago,string? QrDataUrl,string ComprobanteUrl,string Mensaje);

public sealed record CrearPedidoCarritoCompradorRequest(long IdUsuario,string TipoEntrega,decimal? DistanciaKm,long? IdMetodoPago,IReadOnlyCollection Items);

public sealed record CarritoProductoRequest(long IdProducto, int Cantidad);

public sealed record CrearPedidoCarritoCompradorResponse(long IdCarrito,long IdPedido,IReadOnlyCollection PedidosTienda,IReadOnlyCollection Detalles,decimal Subtotal,decimal CostoEnvio,decimal Total,string MetodoPago,string ReferenciaPago,string? QrDataUrl,string ComprobanteUrl,string Mensaje);

public sealed record PedidoTiendaCarritoResponse(long IdPedidoTienda,long IdTienda,decimal SubtotalTienda);

public sealed record PedidoCarritoDetalleResponse(long IdProducto,string NombreProducto,int Cantidad,decimal PrecioUnitario,decimal Subtotal);

public sealed record ConfirmarEntregaRequest(long IdUsuario);

public sealed record ConfirmarEntregaResponse(long IdPedido,long IdPedidoTienda,string EstadoEntrega,string EstadoPago,string Mensaje);

public sealed record FavoritoCompradorRequest(long IdUsuario, long IdProducto);

public sealed record CrearResenaCompradorRequest(long IdUsuario,long? IdProducto,long? IdTienda,int Calificacion,string? Comentario);

public sealed record ConfirmarPagoVendedorRequest(long IdUsuario,string? Observacion);

public sealed record ConfirmarPagoVendedorResponse(long IdPago,long IdPedido,string EstadoPago,string EstadoPedido,DateTime? FechaConfirmado,string Mensaje);

public sealed record CrearProductoVendedorResponse(long IdProducto,long IdTienda,long IdCategoria,string UrlImagen);