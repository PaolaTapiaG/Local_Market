using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public static partial class PortalPostgresInitializer
{
    private static Task EnsurePortalSchemaAsync(MarketplacePgDbContext dbContext)
    {
        return dbContext.Database.ExecuteSqlRawAsync("""
            ALTER TABLE usuarios
            ADD COLUMN IF NOT EXISTS password_hash VARCHAR(128) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS foto_perfil_url TEXT;

            ALTER TABLE tiendas
            ADD COLUMN IF NOT EXISTS qr_pago_url TEXT;

            ALTER TABLE pagos
            ADD COLUMN IF NOT EXISTS id_pedido_tienda BIGINT,
            ADD COLUMN IF NOT EXISTS codigo_qr TEXT,
            ADD COLUMN IF NOT EXISTS fecha_confirmado TIMESTAMP,
            ADD COLUMN IF NOT EXISTS observacion TEXT,
            ADD COLUMN IF NOT EXISTS url_comprobante TEXT;

            UPDATE pagos pago
            SET id_pedido_tienda = tienda_pedido.id_pedido_tienda
            FROM (
                SELECT DISTINCT ON (id_pedido) id_pedido, id_pedido_tienda
                FROM pedido_tiendas
                ORDER BY id_pedido, id_pedido_tienda
            ) tienda_pedido
            WHERE pago.id_pedido = tienda_pedido.id_pedido
              AND pago.id_pedido_tienda IS NULL;

            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_pagos_pedido_tienda'
                ) THEN
                    ALTER TABLE pagos
                    ADD CONSTRAINT fk_pagos_pedido_tienda
                    FOREIGN KEY (id_pedido_tienda)
                    REFERENCES pedido_tiendas(id_pedido_tienda)
                    ON DELETE SET NULL;
                END IF;
            END $$;

            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1
                    FROM information_schema.columns
                    WHERE table_name = 'pagos' AND column_name = 'codigo_qr_simulado'
                ) THEN
                    EXECUTE 'UPDATE pagos SET codigo_qr = codigo_qr_simulado WHERE codigo_qr IS NULL AND codigo_qr_simulado IS NOT NULL';
                END IF;
            END $$;

            ALTER TABLE resenas
            ADD COLUMN IF NOT EXISTS fecha_resena TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

            DO $$
            BEGIN
                IF to_regclass('public.pedidos') IS NOT NULL THEN
                    ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS chk_pedido_estado;
                    ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS chk_estado_pedido;
                    ALTER TABLE pedidos ADD CONSTRAINT chk_estado_pedido
                    CHECK (estado_pedido IN ('PENDIENTE', 'ESPERANDO_PAGO', 'PAGO_PARCIAL', 'PAGADO', 'ACEPTADO', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO'));
                END IF;

                IF to_regclass('public.entregas') IS NOT NULL THEN
                    ALTER TABLE entregas DROP CONSTRAINT IF EXISTS chk_estado_entrega;
                    ALTER TABLE entregas ADD CONSTRAINT chk_estado_entrega
                    CHECK (estado_entrega IN ('PENDIENTE', 'PREPARANDO', 'EN_CAMINO', 'ENTREGADO', 'RECOGIDO', 'CANCELADO'));
                END IF;
            END $$;

            CREATE TABLE IF NOT EXISTS carritos (
                id_carrito BIGSERIAL PRIMARY KEY,
                id_usuario BIGINT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
                estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
                fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT chk_carrito_estado CHECK (estado IN ('ACTIVO', 'CERRADO', 'ABANDONADO'))
            );

            CREATE TABLE IF NOT EXISTS carrito_detalles (
                id_carrito_detalle BIGSERIAL PRIMARY KEY,
                id_carrito BIGINT NOT NULL REFERENCES carritos(id_carrito) ON DELETE CASCADE,
                id_producto BIGINT NOT NULL REFERENCES productos(id_producto) ON DELETE RESTRICT,
                cantidad INTEGER NOT NULL,
                precio_unitario NUMERIC(10, 2) NOT NULL,
                subtotal NUMERIC(10, 2) NOT NULL,
                CONSTRAINT chk_carrito_cantidad CHECK (cantidad > 0),
                CONSTRAINT chk_carrito_precio CHECK (precio_unitario >= 0),
                CONSTRAINT chk_carrito_subtotal CHECK (subtotal >= 0)
            );

            CREATE TABLE IF NOT EXISTS sesiones_usuario (
                id_sesion BIGSERIAL PRIMARY KEY,
                id_usuario BIGINT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
                token_sesion VARCHAR(160) NOT NULL UNIQUE,
                rol_activo VARCHAR(50) NOT NULL,
                fecha_inicio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                fecha_expiracion TIMESTAMP NOT NULL,
                estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVA',
                CONSTRAINT chk_sesion_estado CHECK (estado IN ('ACTIVA', 'CERRADA', 'EXPIRADA'))
            );
            """);
    }
}
