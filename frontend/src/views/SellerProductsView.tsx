import { useEffect, useState } from 'react'
import {
  CategorySalesCard,
  InventoryLowCard,
  ProductFormDrawer,
  ProductTable,
  SellerIcon,
  SellerPanelShell,
  type ProductFormValues,
  type SellerPanelView,
} from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import { publicarProductoVendedor, subirImagenProductoVendedor, editarProductoVendedor } from '../services/api'
import type { AuthUser, PortalResumen, ProductoPg } from '../types/portal'
import { getCategoriaNombre, getImagenPrincipal } from '../utils/portalSelectors'

type SellerProductsViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerProductsView({ user, onLogout, onNavigate }: SellerProductsViewProps) {
  const { data, sellerInfo, products, orderDetails, loading, error, reload, notificationsCount, messagesCount } = useSellerData(user)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState<number | null>(null)
  const [savingProduct, setSavingProduct] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (window.sessionStorage.getItem('marketplace_products_action') === 'new') {
      window.sessionStorage.removeItem('marketplace_products_action')
      setDrawerOpen(true)
    }
  }, [])

  async function saveProduct(values: ProductFormValues) {
    setSavingProduct(true)
    setNotice('')
    try {
      if (editingProductId !== null) {
        // Editar producto existente
        await editarProductoVendedor(editingProductId, {
          idUsuario: user.idUsuario,
          nombreProducto: values.nombreProducto,
          descripcion: values.descripcion,
          precio: values.precio,
          stock: values.stock,
          unidadMedida: values.unidadMedida,
        })
        setNotice('Producto actualizado correctamente.')
      } else {
        // Crear nuevo producto
        await publicarProductoVendedor({
          idUsuario: user.idUsuario,
          idTienda: sellerInfo?.idTienda,
          nombreProducto: values.nombreProducto,
          descripcion: values.descripcion,
          precio: values.precio,
          stock: values.stock,
          unidadMedida: values.unidadMedida,
          categoria: values.categoria,
          urlImagen: values.urlImagen,
          vendedorConTienda: true,
          nombreTienda: sellerInfo?.nombreTienda ?? `Tienda de ${user.nombres}`,
          descripcionTienda: sellerInfo?.descripcion,
          direccionTexto: sellerInfo?.direccionTexto ?? 'Zona no registrada',
          ciudad: sellerInfo?.ciudad ?? 'Tarija',
          departamento: sellerInfo?.departamento ?? 'Tarija',
          telefonoContacto: sellerInfo?.telefonoContacto ?? user.telefono,
          latitud: sellerInfo?.latitud ?? -21.5355,
          longitud: sellerInfo?.longitud ?? -64.7296,
          horariosEntrega: sellerInfo?.descripcion?.match(/Horarios:\s*([^|]+)/i)?.[1]?.trim(),
          tiposPagoAceptados: 'QR LOCAL, EFECTIVO CONTRA ENTREGA',
          entregaDomicilio: true,
          recojoEnTienda: true,
        })
        setNotice('Producto guardado con imagen y stock en PostgreSQL.')
      }
      setDrawerOpen(false)
      setEditingProductId(null)
      await reload()
    } catch (currentError) {
      const message = currentError instanceof Error ? currentError.message : 'No se pudo guardar el producto.'
      setNotice(message)
      throw new Error(message)
    } finally {
      setSavingProduct(false)
    }
  }

  function handleEditProduct(productId: string) {
    setEditingProductId(Number(productId))
    setDrawerOpen(true)
  }

  function handleCloseDrawer() {
    setDrawerOpen(false)
    setEditingProductId(null)
  }

  if (loading) {
    return (
      <SellerPanelShell activeView="productos" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <main className="px-5 py-6 xl:px-8">
          <div className="text-center text-gray-500">Cargando productos...</div>
        </main>
      </SellerPanelShell>
    )
  }

  if (error) {
    return (
      <SellerPanelShell activeView="productos" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <main className="px-5 py-6 xl:px-8">
          <div className="text-center text-red-500">Error al cargar productos: {error}</div>
        </main>
      </SellerPanelShell>
    )
  }

  const lowInventoryItems = products
    .filter((p) => (p.stock || 0) < 5)
    .slice(0, 5)
    .map((p) => ({
      image: data ? getImagenPrincipal(data, p.idProducto) : '/productos/sin-imagen.svg',
      name: p.nombreProducto,
      units: p.stock || 0,
    }))

  const productCategorySales = data ? buildCategorySales(data, products) : []
  const categoryOptions = data?.categorias.map((category) => category.nombreCategoria) ?? []
  const locationLines = [
    sellerInfo?.direccionTexto ?? 'Zona no registrada',
    sellerInfo ? `${sellerInfo.ciudad}, ${sellerInfo.departamento ?? 'Tarija'}` : 'Tarija',
  ]

  return (
    <SellerPanelShell activeView="productos" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Productos</h1>
            <p className="mt-2 text-base font-medium text-[#5f4c3a]">
              Administra tu catálogo, stock y publicaciones.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-3 rounded-xl bg-[#cf5a2f] px-5 py-3 font-black text-white shadow-lg shadow-[#cf5a2f]/25 transition hover:bg-[#b84b27]"
              onClick={() => setDrawerOpen(true)}
              type="button"
            >
              <SellerIcon className="h-5 w-5" name="plus" />
              Nuevo producto
            </button>
            <button className={secondaryButtonClassName} type="button">
              <SellerIcon className="h-5 w-5" name="upload" />
              Importar
            </button>
            <button className={secondaryButtonClassName} type="button">
              <SellerIcon className="h-5 w-5" name="filter" />
              Filtros
            </button>
          </div>
        </div>
        {notice ? (
          <div className="mb-5 rounded-xl border border-[#d7ddac] bg-[#f4f7e8] px-5 py-3 text-sm font-black text-[#52682b]">
            {notice}
          </div>
        ) : null}

        <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            <div className="relative">
              <SellerIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a6653]" name="search" />
              <input
                className="h-14 w-full rounded-xl border border-[#e2cdb4] bg-white/95 px-12 text-sm font-semibold text-[#3f2b1f] shadow-sm outline-none transition placeholder:text-[#9b8874] focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
                placeholder="Buscar productos..."
                type="search"
              />
            </div>

            <ProductTable products={products.map((p) => ({
              name: p.nombreProducto,
              category: data ? getCategoriaNombre(data, p.idCategoria) : String(p.idCategoria),
              image: data ? getImagenPrincipal(data, p.idProducto) : '/productos/sin-imagen.svg',
              sku: String(p.idProducto),
              price: `Bs ${(p.precio || 0).toFixed(2)}`,
              sales: orderDetails
                .filter((detail) => detail.idProducto === p.idProducto)
                .reduce((sum, detail) => sum + detail.cantidad, 0),
              stock: p.stock || 0,
              status: (p.stock || 0) > 0 ? 'Activo' : 'Pausado',
              onEdit: handleEditProduct,
            }))} />

            <div className="grid gap-5 lg:grid-cols-[0.9fr_1fr]">
              <InventoryLowCard items={lowInventoryItems} />
              <CategorySalesCard categories={productCategorySales} />
            </div>
          </div>

          <ProductFormDrawer
            categories={categoryOptions.length > 0 ? categoryOptions : ['Artesanias']}
            defaultValues={editingProductId !== null ? (() => {
              const product = products.find(p => p.idProducto === editingProductId)
              if (!product) return undefined
              return {
                nombreProducto: product.nombreProducto,
                descripcion: product.descripcion || '',
                precio: product.precio || 0,
                stock: product.stock || 0,
                unidadMedida: product.unidadMedida || 'unidad',
                categoria: data ? getCategoriaNombre(data, product.idCategoria) : 'Artesanias',
                urlImagen: data ? getImagenPrincipal(data, product.idProducto) : '/productos/sin-imagen.svg',
              }
            })() : undefined}
            locationLines={locationLines}
            open={drawerOpen}
            saving={savingProduct}
            onClose={handleCloseDrawer}
            onSubmit={saveProduct}
            onUploadImage={async (file) => {
              const result = await subirImagenProductoVendedor(file)
              return result.urlImagen
            }}
          />
        </section>
      </main>
    </SellerPanelShell>
  )
}

const secondaryButtonClassName = 'inline-flex items-center gap-3 rounded-xl border border-[#e2cdb4] bg-white/90 px-5 py-3 font-black text-[#4b3425] shadow-sm transition hover:bg-[#fffaf2]'

function buildCategorySales(data: PortalResumen, products: ProductoPg[]) {
  const colors = ['#536b25', '#cf5a2f', '#315b8b', '#8a5a22', '#7d8a43', '#b85c38']
  const total = Math.max(1, products.length)
  const grouped = products.reduce((summary, product) => {
    summary.set(product.idCategoria, (summary.get(product.idCategoria) ?? 0) + 1)
    return summary
  }, new Map<number, number>())

  return Array.from(grouped.entries()).map(([categoryId, count], index) => ({
    color: colors[index % colors.length],
    label: getCategoriaNombre(data, categoryId),
    value: Math.round((count / total) * 100),
  }))
}
