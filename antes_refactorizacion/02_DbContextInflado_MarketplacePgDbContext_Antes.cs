// BAD SMELL: DbContext inflado.
// El DbContext expone DbSet y ademas contiene toda la configuracion
// de entidades, relaciones, indices y restricciones.

using Microsoft.EntityFrameworkCore;

namespace EvidenciasBadSmells.Antes;

public sealed class MarketplacePgDbContext : DbContext
{
    public DbSet<UsuarioPgRegistro> Usuarios => Set<UsuarioPgRegistro>();
    public DbSet<RolPgRegistro> Roles => Set<RolPgRegistro>();
    public DbSet<TiendaPgRegistro> Tiendas => Set<TiendaPgRegistro>();
    public DbSet<ProductoPgRegistro> Productos => Set<ProductoPgRegistro>();
    public DbSet<PedidoPgRegistro> Pedidos => Set<PedidoPgRegistro>();
    public DbSet<PagoPgRegistro> Pagos => Set<PagoPgRegistro>();

    public MarketplacePgDbContext(DbContextOptions<MarketplacePgDbContext> options) : base(options) {}

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UsuarioPgRegistro>(entity =>
        {
            entity.ToTable("usuarios");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Nombre).HasColumnName("nombre").HasMaxLength(120).IsRequired();
            entity.Property(x => x.Email).HasColumnName("email").HasMaxLength(150).IsRequired();
            entity.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<TiendaPgRegistro>(entity =>
        {
            entity.ToTable("tiendas");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Nombre).HasColumnName("nombre").HasMaxLength(160).IsRequired();
            entity.HasOne(x => x.Usuario).WithMany().HasForeignKey(x => x.IdUsuario);
        });

        modelBuilder.Entity<ProductoPgRegistro>(entity =>
        {
            entity.ToTable("productos");
            entity.HasKey(x => x.Id);
            entity.HasOne(x => x.Tienda).WithMany().HasForeignKey(x => x.IdTienda);
        });

        modelBuilder.Entity<PedidoPgRegistro>(entity =>
        {
            entity.ToTable("pedidos");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Estado).HasColumnName("estado").HasMaxLength(30);
        });

        modelBuilder.Entity<PagoPgRegistro>(entity =>
        {
            entity.ToTable("pagos");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Estado).HasColumnName("estado").HasMaxLength(40);
        });
    }
}

public sealed class UsuarioPgRegistro { public int Id { get; set; } public string Nombre { get; set; } = ""; public string Email { get; set; } = ""; }
public sealed class RolPgRegistro { public int Id { get; set; } public string Nombre { get; set; } = ""; }
public sealed class TiendaPgRegistro { public int Id { get; set; } public int IdUsuario { get; set; } public string Nombre { get; set; } = ""; public UsuarioPgRegistro? Usuario { get; set; } }
public sealed class ProductoPgRegistro { public int Id { get; set; } public int IdTienda { get; set; } public TiendaPgRegistro? Tienda { get; set; } }
public sealed class PedidoPgRegistro { public int Id { get; set; } public string Estado { get; set; } = ""; }
public sealed class PagoPgRegistro { public int Id { get; set; } public string Estado { get; set; } = ""; }
