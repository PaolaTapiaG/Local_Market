import { Card, SectionHeader } from '../components/ui'
import { DataTable } from '../components/portal/DataTable'
import { MetricCard } from '../components/portal/MetricCard'
import { PanelLayout } from '../components/portal/PanelLayout'
import { StatusBadge } from '../components/portal/StatusBadge'
import type { PortalResumen, Tienda, Usuario, Pago } from '../types/portal'
import { formatMoney } from '../utils/formatters'
import { getMetodoPagoNombre, getRolesUsuario, getUsuarioNombre } from '../utils/portalSelectors'

type AdminDashboardViewProps = {
  data: PortalResumen
  backendUnavailable: boolean
}

export function AdminDashboardView({ data, backendUnavailable }: AdminDashboardViewProps) {
  const ventas = data.pagos
    .filter((pago) => pago.estadoPago === 'APROBADO')
    .reduce((total, pago) => total + pago.monto, 0)
  const tiendasActivas = data.tiendas.filter((tienda) => tienda.estado === 'ACTIVA').length

  return (
    <PanelLayout
      eyebrow="Interfaz del administrador"
      title="Control global del marketplace"
      description="Gestiona usuarios, roles, tiendas, productos, pagos locales, resenas y estados generales desde la estructura de PostgreSQL."
      badge={backendUnavailable ? 'Sin conexion PostgreSQL' : 'PostgreSQL conectado'}
    >
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <MetricCard label="Usuarios" value={data.usuarios.length} helper="Tabla usuarios + usuario_roles" />
        <MetricCard label="Tiendas activas" value={tiendasActivas} helper="Tabla tiendas" />
        <MetricCard label="Productos" value={data.productos.length} helper="Tabla productos" />
        <MetricCard label="Ventas aprobadas" value={formatMoney(ventas)} helper="Tabla pagos" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader title="Usuarios y roles" />
          <DataTable<Usuario>
            columns={[
              { header: 'Usuario', render: (item) => `${item.nombres} ${item.apellidos ?? ''}`.trim() },
              { header: 'Email', render: (item) => item.email },
              { header: 'Roles', render: (item) => getRolesUsuario(data, item.idUsuario) || 'Sin rol' },
              { header: 'Estado', render: (item) => <StatusBadge value={item.estado} /> },
            ]}
            data={data.usuarios}
            getKey={(item) => item.idUsuario}
          />
        </Card>

        <Card>
          <SectionHeader title="Tiendas registradas" />
          <DataTable<Tienda>
            columns={[
              { header: 'Tienda', render: (item) => item.nombreTienda },
              { header: 'Vendedor', render: (item) => getUsuarioNombre(data, item.idUsuario) },
              { header: 'Ciudad', render: (item) => item.ciudad },
              { header: 'Estado', render: (item) => <StatusBadge value={item.estado} /> },
            ]}
            data={data.tiendas}
            getKey={(item) => item.idTienda}
          />
        </Card>

        <Card className="xl:col-span-2">
          <SectionHeader title="Pagos locales" />
          <DataTable<Pago>
            columns={[
              { header: 'Referencia', render: (item) => item.referenciaPago ?? 'Sin referencia' },
              { header: 'Pedido', render: (item) => `#${item.idPedido}` },
              { header: 'Metodo', render: (item) => getMetodoPagoNombre(data, item.idMetodoPago) },
              { header: 'Monto', render: (item) => formatMoney(item.monto) },
              { header: 'Estado', render: (item) => <StatusBadge value={item.estadoPago} /> },
            ]}
            data={data.pagos}
            getKey={(item) => item.idPago}
          />
        </Card>
      </div>
    </PanelLayout>
  )
}
