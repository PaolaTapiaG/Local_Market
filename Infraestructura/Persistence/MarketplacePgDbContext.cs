using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public sealed class MarketplacePgDbContext(DbContextOptions<MarketplacePgDbContext> options) : DbContext(options)
{
    public DbSet<RolPgRegistro> Roles => Set<RolPgRegistro>();
    public DbSet<UsuarioPgRegistro> Usuarios => Set<UsuarioPgRegistro>();
    public DbSet<UsuarioRolPgRegistro> UsuarioRoles => Set<UsuarioRolPgRegistro>();
    public DbSet<DireccionUsuarioPgRegistro> DireccionesUsuario => Set<DireccionUsuarioPgRegistro>();
    public DbSet<TiendaPgRegistro> Tiendas => Set<TiendaPgRegistro>();
    public DbSet<CategoriaPgRegistro> Categorias => Set<CategoriaPgRegistro>();
    public DbSet<ProductoPgRegistro> Productos => Set<ProductoPgRegistro>();
    public DbSet<ProductoImagenPgRegistro> ProductoImagenes => Set<ProductoImagenPgRegistro>();
    public DbSet<CarritoPgRegistro> Carritos => Set<CarritoPgRegistro>();
    public DbSet<CarritoDetallePgRegistro> CarritoDetalles => Set<CarritoDetallePgRegistro>();
    public DbSet<PedidoPgRegistro> Pedidos => Set<PedidoPgRegistro>();
    public DbSet<PedidoTiendaPgRegistro> PedidoTiendas => Set<PedidoTiendaPgRegistro>();
    public DbSet<PedidoDetallePgRegistro> PedidoDetalles => Set<PedidoDetallePgRegistro>();
    public DbSet<MetodoPagoPgRegistro> MetodosPago => Set<MetodoPagoPgRegistro>();
    public DbSet<PagoPgRegistro> Pagos => Set<PagoPgRegistro>();
    public DbSet<EntregaPgRegistro> Entregas => Set<EntregaPgRegistro>();
    public DbSet<ResenaPgRegistro> Resenas => Set<ResenaPgRegistro>();
    public DbSet<FavoritoPgRegistro> Favoritos => Set<FavoritoPgRegistro>();
    public DbSet<SesionUsuarioPgRegistro> SesionesUsuario => Set<SesionUsuarioPgRegistro>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ConfigureMarketplacePortal();
    }
}
