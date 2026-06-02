import { useEffect, useState } from 'react'
import {
  DeliveryPoliciesCard,
  ScheduleCard,
  SellerIcon,
  SellerPanelShell,
  ServicePreferencesCard,
  StoreLocationMap,
  StoreProfileCard,
  VerificationDocumentsCard,
  type SellerPanelView,
  type StoreLocationField,
  type StoreProfileEditableField,
} from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import { guardarPerfilVendedor } from '../services/api'
import type { AuthUser } from '../types/portal'
import {
  buildDeliveryPolicies,
  buildLocationInfo,
  buildProfileForm,
  buildProfileSavePayload,
  buildScheduleInfo,
  buildStoreProfileInfo,
  hasValidCoordinates,
  type StoreProfileForm,
} from './sellerStoreProfileUtils'

type SellerStoreProfileViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

const emptyLocation = {
  address: '',
  latitude: '0',
  longitude: '0',
  reference: '',
  serviceZone: 'Tarija',
}

const emptyProfile: StoreProfileForm = {
  description: '',
  delivery: false,
  name: '',
  pickup: false,
  phone: '',
  schedule: '',
  whatsapp: '',
}

export function SellerStoreProfileView({ user, onLogout, onNavigate }: SellerStoreProfileViewProps) {
  const sellerData = useSellerData(user)
  const { sellerInfo, products, reviews, loading, error, reload, notificationsCount, messagesCount } = sellerData
  const [locationMessage, setLocationMessage] = useState<string | null>(null)
  const [profileMessage, setProfileMessage] = useState<string | null>(null)
  const [isSavingLocation, setIsSavingLocation] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [editableLocation, setEditableLocation] = useState(emptyLocation)
  const [profileForm, setProfileForm] = useState<StoreProfileForm>(emptyProfile)

  useEffect(() => {
    if (sellerInfo) {
      setEditableLocation(buildLocationInfo(sellerInfo))
      setProfileForm(buildProfileForm(sellerInfo, user))
    }
  }, [sellerInfo, user])

  if (loading) {
    return (
      <SellerPanelShell activeView="ubicacion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <main className="px-5 py-6 xl:px-8">
          <div className="text-center text-gray-500">Cargando informacion de la tienda...</div>
        </main>
      </SellerPanelShell>
    )
  }

  if (error || !sellerInfo) {
    return (
      <SellerPanelShell activeView="ubicacion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
        <main className="px-5 py-6 xl:px-8">
          <div className="text-center text-red-500">
            {error ?? 'Este vendedor aun no tiene tienda registrada en PostgreSQL.'}
          </div>
        </main>
      </SellerPanelShell>
    )
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.calificacion, 0) / reviews.length
    : 0

  const saveProfile = async (messageSetter: (message: string | null) => void) => {
    if (!hasValidCoordinates(editableLocation)) {
      messageSetter('Latitud y longitud deben ser numeros validos.')
      return false
    }

    await guardarPerfilVendedor(buildProfileSavePayload(user, sellerInfo, profileForm, editableLocation))
    await reload()
    return true
  }

  const handleSaveLocation = async () => {
    setIsSavingLocation(true)
    setLocationMessage(null)
    try {
      if (await saveProfile(setLocationMessage)) {
        setLocationMessage('Ubicacion guardada en PostgreSQL.')
      }
    } catch (err) {
      console.error(err)
      setLocationMessage('No se pudo guardar la ubicacion.')
    } finally {
      setIsSavingLocation(false)
    }
  }

  const handleSaveProfile = async () => {
    setIsSavingProfile(true)
    setProfileMessage(null)
    try {
      if (await saveProfile(setProfileMessage)) {
        setProfileMessage('Informacion de tienda guardada.')
      }
    } catch (err) {
      console.error(err)
      setProfileMessage('No se pudo guardar la informacion.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  return (
    <SellerPanelShell activeView="ubicacion" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={messagesCount}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Perfil de la tienda</h1>
            <p className="mt-2 text-base font-medium text-[#5f4c3a]">
              Informacion publica, ubicacion y atencion registradas en PostgreSQL.
            </p>
          </div>

          <button
            className="inline-flex w-fit items-center gap-3 rounded-xl border border-[#cf5a2f] bg-white/95 px-5 py-3 font-black text-[#cf5a2f] shadow-sm transition hover:bg-[#fff0e8]"
            type="button"
          >
            Vista publica
            <SellerIcon className="h-5 w-5" name="eye" />
          </button>
        </div>

        <section className="grid gap-5 2xl:grid-cols-[minmax(360px,1fr)_minmax(280px,0.55fr)_minmax(420px,1.08fr)]">
          <StoreProfileCard
            profile={buildStoreProfileInfo(profileForm, user, products.length, averageRating, reviews.length)}
            onChange={(field: StoreProfileEditableField, value) =>
              setProfileForm((current) => ({ ...current, [field]: value }))}
            onSave={handleSaveProfile}
            saving={isSavingProfile}
            saveMessage={profileMessage ?? undefined}
          />
          <ScheduleCard
            info={buildScheduleInfo(profileForm)}
            onDeliveryChange={(delivery) => setProfileForm((current) => ({ ...current, delivery }))}
            onPickupChange={(pickup) => setProfileForm((current) => ({ ...current, pickup }))}
            onSave={handleSaveProfile}
            onScheduleChange={(schedule) => setProfileForm((current) => ({ ...current, schedule }))}
            saving={isSavingProfile}
          />
          <StoreLocationMap
            location={editableLocation}
            onTextChange={(field: StoreLocationField, value) =>
              setEditableLocation((current) => ({ ...current, [field]: value }))}
            onLocationChange={({ latitud, longitud }) =>
              setEditableLocation((current) => ({
                ...current,
                latitude: String(latitud),
                longitude: String(longitud),
              }))}
            onSaveLocation={handleSaveLocation}
            saving={isSavingLocation}
            saveMessage={locationMessage ?? undefined}
          />
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <VerificationDocumentsCard documents={[]} />
          <DeliveryPoliciesCard policies={buildDeliveryPolicies(sellerInfo)} />
          <ServicePreferencesCard preferences={{
            channels: [sellerInfo.telefonoContacto ? 'Telefono registrado' : 'Sin telefono registrado'],
            language: 'Espanol',
            responseTarget: 'Definido por el vendedor',
          }} />
        </section>
      </main>
    </SellerPanelShell>
  )
}
