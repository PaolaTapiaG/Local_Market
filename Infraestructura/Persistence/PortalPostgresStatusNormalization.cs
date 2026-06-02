using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistence;

public static partial class PortalPostgresInitializer
{
    private static Task NormalizePortalStatusesAsync(MarketplacePgDbContext dbContext)
    {
        return dbContext.Database.ExecuteSqlRawAsync("""
            UPDATE usuarios
            SET estado = 'ACTIVO'
            WHERE estado = 'ACTIVA';

            UPDATE metodos_pago
            SET estado = 'ACTIVO'
            WHERE estado = 'ACTIVA';

            UPDATE producto_imagenes
            SET url_imagen = '/productos/sin-imagen.svg'
            WHERE url_imagen ILIKE 'data:image/%';

            DO $$
            DECLARE qr_target BIGINT;
            BEGIN
                SELECT id_metodo_pago INTO qr_target
                FROM metodos_pago
                WHERE nombre_metodo = 'QR LOCAL'
                   OR UPPER(nombre_metodo) IN ('QR SIMULADO', 'QR LOCAL SIMULADO')
                ORDER BY CASE WHEN nombre_metodo = 'QR LOCAL' THEN 0 ELSE 1 END, id_metodo_pago
                LIMIT 1;

                IF qr_target IS NOT NULL THEN
                    UPDATE pagos
                    SET id_metodo_pago = qr_target
                    WHERE id_metodo_pago IN (
                        SELECT id_metodo_pago
                        FROM metodos_pago
                        WHERE UPPER(nombre_metodo) IN ('QR SIMULADO', 'QR LOCAL SIMULADO')
                    );

                    DELETE FROM metodos_pago
                    WHERE id_metodo_pago <> qr_target
                      AND UPPER(nombre_metodo) IN ('QR SIMULADO', 'QR LOCAL SIMULADO');

                    UPDATE metodos_pago
                    SET nombre_metodo = 'QR LOCAL',
                        descripcion = 'Pago local mediante codigo QR para compradores en Tarija.',
                        estado = 'ACTIVO'
                    WHERE id_metodo_pago = qr_target;
                END IF;
            END $$;

            DO $$
            DECLARE cash_target BIGINT;
            BEGIN
                SELECT id_metodo_pago INTO cash_target
                FROM metodos_pago
                WHERE nombre_metodo = 'EFECTIVO CONTRA ENTREGA'
                   OR UPPER(nombre_metodo) = 'EFECTIVO'
                ORDER BY CASE WHEN nombre_metodo = 'EFECTIVO CONTRA ENTREGA' THEN 0 ELSE 1 END, id_metodo_pago
                LIMIT 1;

                IF cash_target IS NOT NULL THEN
                    UPDATE pagos
                    SET id_metodo_pago = cash_target
                    WHERE id_metodo_pago IN (
                        SELECT id_metodo_pago
                        FROM metodos_pago
                        WHERE UPPER(nombre_metodo) = 'EFECTIVO'
                    );

                    DELETE FROM metodos_pago
                    WHERE id_metodo_pago <> cash_target
                      AND UPPER(nombre_metodo) = 'EFECTIVO';

                    UPDATE metodos_pago
                    SET nombre_metodo = 'EFECTIVO CONTRA ENTREGA',
                        estado = 'ACTIVO'
                    WHERE id_metodo_pago = cash_target;
                END IF;
            END $$;
            """);
    }
}
