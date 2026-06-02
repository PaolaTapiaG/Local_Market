import { useEffect, useState, type ChangeEvent } from 'react'
import { SellerIcon, SellerPanelShell, type SellerPanelView } from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import { guardarPerfilVendedor } from '../services/api'
import type { AuthUser } from '../types/portal'
import { buildProfileForm } from './sellerStoreProfileUtils'

type SellerConfigViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerConfigView({ user, onLogout, onNavigate }: SellerConfigViewProps) {
  const { sellerInfo, loading, error, reload, notificationsCount, messagesCount } = useSellerData(user)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    nombreTienda: '',
    descripcion: '',
    horarioAtencion: '',
    telefonoContacto: '',
    direccion: '',
  })

  useEffect(() => {
    const profile = sellerInfo ? buildProfileForm(sellerInfo, user) : null
    setFormData({
      nombreTienda: sellerInfo?.nombreTienda || '',
      descripcion: profile?.description || '',
      horarioAtencion: profile?.schedule || '',
      telefonoContacto: profile?.phone || user.telefono || '',
      direccion: sellerInfo?.direccionTexto || '',
    })
  }, [sellerInfo, user.telefono])

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await guardarPerfilVendedor({
        idUsuario: user.idUsuario,
        idTienda: sellerInfo?.idTienda,
        vendedorConTienda: true,
        nombreTienda: formData.nombreTienda,
        descripcionTienda: formData.descripcion,
        direccionTexto: formData.direccion,
        ciudad: sellerInfo?.ciudad || 'Tarija',
        departamento: sellerInfo?.departamento || 'Tarija',
        telefonoContacto: formData.telefonoContacto,
        latitud: sellerInfo?.latitud,
        longitud: sellerInfo?.longitud,
        horariosEntrega: formData.horarioAtencion,
        tiposPagoAceptados: 'QR LOCAL, EFECTIVO CONTRA ENTREGA',
        entregaDomicilio: true,
        recojoEnTienda: true,
      })
      await reload()
      alert('Configuracion guardada correctamente')
    } catch (err) {
      console.error(err)
      alert('Error al guardar la configuracion')
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <SellerPanelShell activeView="configuracion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <div className="flex items-center justify-center py-12">
          <p className="text-[#5f4c3a]">Cargando configuracion...</p>
        </div>
      </SellerPanelShell>
    )
  }

  if (error) {
    return (
      <SellerPanelShell activeView="configuracion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-800">Error: {error}</p>
        </div>
      </SellerPanelShell>
    )
  }

  return (
    <SellerPanelShell activeView="configuracion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Configuracion</h1>
          <p className="mt-2 text-base font-medium text-[#5f4c3a]">
            Administra datos reales de tu tienda en PostgreSQL.
          </p>
        </div>

        <div className="max-w-2xl space-y-6">
          <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-6 shadow-sm">
            <h2 className="mb-4 font-black text-[#2f2118]">Informacion de la tienda</h2>
            <div className="space-y-4">
              <Field label="Nombre de la tienda" name="nombreTienda" value={formData.nombreTienda} onChange={handleChange} />
              <Field label="Direccion" name="direccion" value={formData.direccion} onChange={handleChange} />
              <Field label="Telefono" name="telefonoContacto" value={formData.telefonoContacto} onChange={handleChange} />
              <Field label="Horario de atencion" name="horarioAtencion" value={formData.horarioAtencion} onChange={handleChange} />
              <label>
                <span className="block text-sm font-black text-[#4b3425]">Descripcion</span>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows={4}
                  className="mt-2 w-full rounded-lg border border-[#e8dccb] px-4 py-2 text-[#2f2118] placeholder-[#a89c8e] focus:outline-none focus:ring-2 focus:ring-[#a0704d]"
                  placeholder="Describe tu tienda"
                />
              </label>
            </div>
          </section>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 rounded-xl border border-[#a0704d] bg-[#a0704d] px-6 py-3 font-black text-white transition hover:bg-[#8c5c3f] disabled:opacity-50"
              type="button"
            >
              <SellerIcon name="edit" className="h-5 w-5" />
              {isSaving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </main>
    </SellerPanelShell>
  )
}

function Field({
  label,
  name,
  onChange,
  value,
}: {
  label: string
  name: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  value: string
}) {
  return (
    <label>
      <span className="block text-sm font-black text-[#4b3425]">{label}</span>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className="mt-2 w-full rounded-lg border border-[#e8dccb] px-4 py-2 text-[#2f2118] placeholder-[#a89c8e] focus:outline-none focus:ring-2 focus:ring-[#a0704d]"
      />
    </label>
  )
}
