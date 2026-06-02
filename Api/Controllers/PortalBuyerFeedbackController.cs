using Aplication.Services;
using Infraestructura.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

public sealed partial class PortalController
{
    [HttpPost("comprador/favoritos")]
    public async Task<ActionResult<FavoritoPgRegistro>> GuardarFavoritoComprador(
        [FromBody] FavoritoCompradorRequest request,
        CancellationToken cancellationToken)
    {
        var error = await ValidateFavoriteRequestAsync(request, cancellationToken);
        if (error is not null)
        {
            return error;
        }

        var existing = await dbContext.Favoritos.FirstOrDefaultAsync(
            item => item.IdUsuario == request.IdUsuario && item.IdProducto == request.IdProducto,
            cancellationToken);
        if (existing is not null)
        {
            return Ok(existing);
        }

        var favorite = new FavoritoPgRegistro { IdUsuario = request.IdUsuario, IdProducto = request.IdProducto };
        dbContext.Favoritos.Add(favorite);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Created("/api/portal/resumen", favorite);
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
        if (request.IdUsuario <= 0 || request.Calificacion is < 1 or > 5)
        {
            return BadRequest("La resena necesita comprador y calificacion entre 1 y 5.");
        }

        var error = await ValidateReviewTargetsAsync(request, cancellationToken);
        if (error is not null)
        {
            return error;
        }

        var review = new ResenaPgRegistro
        {
            IdUsuario = request.IdUsuario,
            IdProducto = request.IdProducto,
            IdTienda = request.IdTienda,
            Calificacion = request.Calificacion,
            Comentario = StringUtilities.EmptyToNull(request.Comentario),
            FechaResena = DateTime.UtcNow
        };
        dbContext.Resenas.Add(review);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Created("/api/portal/resumen", review);
    }

    private async Task<ActionResult?> ValidateFavoriteRequestAsync(
        FavoritoCompradorRequest request,
        CancellationToken cancellationToken)
    {
        if (request.IdUsuario <= 0 || request.IdProducto <= 0)
        {
            return BadRequest("El comprador y el producto son obligatorios.");
        }

        var validUser = await dbContext.Usuarios.AnyAsync(item => item.IdUsuario == request.IdUsuario, cancellationToken);
        var validProduct = await dbContext.Productos.AnyAsync(item => item.IdProducto == request.IdProducto, cancellationToken);
        return validUser && validProduct ? null : BadRequest("No se encontro el comprador o el producto.");
    }

    private async Task<ActionResult?> ValidateReviewTargetsAsync(
        CrearResenaCompradorRequest request,
        CancellationToken cancellationToken)
    {
        if (!await dbContext.Usuarios.AnyAsync(item => item.IdUsuario == request.IdUsuario, cancellationToken))
        {
            return BadRequest("No se encontro el comprador.");
        }

        if (request.IdProducto is null && request.IdTienda is null)
        {
            return BadRequest("La resena debe estar asociada a un producto o una tienda.");
        }

        var productIsValid = request.IdProducto is null || await dbContext.Productos.AnyAsync(
            item => item.IdProducto == request.IdProducto.Value,
            cancellationToken);
        var storeIsValid = request.IdTienda is null || await dbContext.Tiendas.AnyAsync(
            item => item.IdTienda == request.IdTienda.Value,
            cancellationToken);

        return productIsValid && storeIsValid ? null : BadRequest("No se encontro el producto o la tienda.");
    }
}
