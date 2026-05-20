using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public sealed class MarketplaceDbContext(DbContextOptions<MarketplaceDbContext> options) : DbContext(options)
{
    public DbSet<UsuarioRegistro> Usuarios => Set<UsuarioRegistro>();
    public DbSet<ArtesanoRegistro> Artesanos => Set<ArtesanoRegistro>();
    public DbSet<CategoriaRegistro> Categorias => Set<CategoriaRegistro>();
    public DbSet<ProductoRegistro> Productos => Set<ProductoRegistro>();
    public DbSet<OrdenRegistro> Ordenes => Set<OrdenRegistro>();
    public DbSet<DetalleOrdenRegistro> DetalleOrden => Set<DetalleOrdenRegistro>();
    public DbSet<PagoRegistro> Pagos => Set<PagoRegistro>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UsuarioRegistro>(entity =>
        {
            entity.ToTable("Usuarios");
            entity.HasKey(usuario => usuario.Id);
            entity.Property(usuario => usuario.NombreCompleto).HasMaxLength(160);
            entity.Property(usuario => usuario.Email).HasMaxLength(180);
            entity.Property(usuario => usuario.Telefono).HasMaxLength(40);
            entity.Property(usuario => usuario.Rol).HasMaxLength(40);
        });

        modelBuilder.Entity<ArtesanoRegistro>(entity =>
        {
            entity.ToTable("Artesanos");
            entity.HasKey(artesano => artesano.Id);
            entity.Property(artesano => artesano.NombreNegocio).HasMaxLength(160);
            entity.Property(artesano => artesano.Especialidad).HasMaxLength(120);
            entity.HasOne(artesano => artesano.Usuario)
                .WithMany()
                .HasForeignKey(artesano => artesano.UsuarioId);
        });

        modelBuilder.Entity<CategoriaRegistro>(entity =>
        {
            entity.ToTable("Categorias");
            entity.HasKey(categoria => categoria.Id);
            entity.Property(categoria => categoria.Nombre).HasMaxLength(80);
        });

        modelBuilder.Entity<ProductoRegistro>(entity =>
        {
            entity.ToTable("Productos");
            entity.HasKey(producto => producto.Id);
            entity.Property(producto => producto.Nombre).HasMaxLength(160);
            entity.Property(producto => producto.Descripcion).HasMaxLength(700);
            entity.Property(producto => producto.Precio).HasColumnType("decimal(18,2)");
            entity.Property(producto => producto.ImagenUrl).HasMaxLength(500);
            entity.HasOne(producto => producto.Artesano)
                .WithMany()
                .HasForeignKey(producto => producto.ArtesanoId);
            entity.HasOne(producto => producto.Categoria)
                .WithMany()
                .HasForeignKey(producto => producto.CategoriaId);
        });

        modelBuilder.Entity<OrdenRegistro>(entity =>
        {
            entity.ToTable("Ordenes");
            entity.HasKey(orden => orden.Id);
            entity.Property(orden => orden.DireccionEntrega).HasMaxLength(260);
            entity.Property(orden => orden.MontoTotal).HasColumnType("decimal(18,2)");
            entity.Property(orden => orden.Estado).HasMaxLength(40);
            entity.HasOne(orden => orden.Cliente)
                .WithMany()
                .HasForeignKey(orden => orden.ClienteId);
        });

        modelBuilder.Entity<DetalleOrdenRegistro>(entity =>
        {
            entity.ToTable("DetalleOrden");
            entity.HasKey(detalle => detalle.Id);
            entity.Property(detalle => detalle.PrecioUnitario).HasColumnType("decimal(18,2)");
            entity.Property(detalle => detalle.Subtotal).HasColumnType("decimal(18,2)");
            entity.HasOne(detalle => detalle.Orden)
                .WithMany(orden => orden.Detalles)
                .HasForeignKey(detalle => detalle.OrdenId);
            entity.HasOne(detalle => detalle.Producto)
                .WithMany()
                .HasForeignKey(detalle => detalle.ProductoId);
        });

        modelBuilder.Entity<PagoRegistro>(entity =>
        {
            entity.ToTable("Pagos");
            entity.HasKey(pago => pago.Id);
            entity.Property(pago => pago.MetodoPago).HasMaxLength(80);
            entity.Property(pago => pago.Referencia).HasMaxLength(80);
            entity.Property(pago => pago.Monto).HasColumnType("decimal(18,2)");
            entity.Property(pago => pago.Estado).HasMaxLength(40);
            entity.HasOne(pago => pago.Orden)
                .WithMany()
                .HasForeignKey(pago => pago.OrdenId);
        });
    }
}

public sealed class UsuarioRegistro
{
    public Guid Id { get; set; }
    public string NombreCompleto { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Telefono { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
}

public sealed class ArtesanoRegistro
{
    public Guid Id { get; set; }
    public Guid UsuarioId { get; set; }
    public string NombreNegocio { get; set; } = string.Empty;
    public string Especialidad { get; set; } = string.Empty;
    public double Latitud { get; set; }
    public double Longitud { get; set; }
    public UsuarioRegistro? Usuario { get; set; }
}

public sealed class CategoriaRegistro
{
    public Guid Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
}

public sealed class ProductoRegistro
{
    public Guid Id { get; set; }
    public Guid ArtesanoId { get; set; }
    public Guid CategoriaId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public decimal Precio { get; set; }
    public int Stock { get; set; }
    public string ImagenUrl { get; set; } = string.Empty;
    public double Latitud { get; set; }
    public double Longitud { get; set; }
    public bool Activo { get; set; } = true;
    public ArtesanoRegistro? Artesano { get; set; }
    public CategoriaRegistro? Categoria { get; set; }
}

public sealed class OrdenRegistro
{
    public Guid Id { get; set; }
    public Guid ClienteId { get; set; }
    public string DireccionEntrega { get; set; } = string.Empty;
    public double LatitudEntrega { get; set; }
    public double LongitudEntrega { get; set; }
    public decimal MontoTotal { get; set; }
    public string Estado { get; set; } = "Pendiente";
    public DateTimeOffset CreadoEn { get; set; }
    public UsuarioRegistro? Cliente { get; set; }
    public ICollection<DetalleOrdenRegistro> Detalles { get; set; } = new List<DetalleOrdenRegistro>();
}

public sealed class DetalleOrdenRegistro
{
    public Guid Id { get; set; }
    public Guid OrdenId { get; set; }
    public Guid ProductoId { get; set; }
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
    public OrdenRegistro? Orden { get; set; }
    public ProductoRegistro? Producto { get; set; }
}

public sealed class PagoRegistro
{
    public Guid Id { get; set; }
    public Guid OrdenId { get; set; }
    public string MetodoPago { get; set; } = string.Empty;
    public string Referencia { get; set; } = string.Empty;
    public decimal Monto { get; set; }
    public string Estado { get; set; } = "Pendiente";
    public string QrImagenBase64 { get; set; } = string.Empty;
    public DateTimeOffset CreadoEn { get; set; }
    public DateTimeOffset ExpiraEn { get; set; }
    public string ComprobanteUrl { get; set; } = string.Empty;
    public OrdenRegistro? Orden { get; set; }
}
