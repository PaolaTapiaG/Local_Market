import { useEffect, useState, useCallback, useMemo } from 'react'
import { eliminarFavoritoComprador, guardarFavoritoComprador } from '../services/api'
import type { AuthUser } from '../types/portal'
import type { BuyerProduct } from '../types/marketplaceView'

interface UseFavoritesOptions {
  user?: AuthUser
  initialFavorites?: { idUsuario: number; idProducto: number }[]
  onLoginRequired?: () => void
  onReload?: () => Promise<void>
  onNotice?: (message: string) => void
}

export function useFavorites(options: UseFavoritesOptions = {}) {
  const { user, initialFavorites = [], onLoginRequired, onReload, onNotice } = options

  const [localFavoriteIds, setLocalFavoriteIds] = useState<Set<number>>(new Set())
  const [removedFavoriteIds, setRemovedFavoriteIds] = useState<Set<number>>(new Set())
  const [savingId, setSavingId] = useState<number | null>(null)

  useEffect(() => {
    setLocalFavoriteIds(new Set())
    setRemovedFavoriteIds(new Set())
  }, [user?.idUsuario])

  const favoriteIds = useMemo(() => {
    const ids = new Set<number>()
    if (!user) {
      return ids
    }

    initialFavorites
      .filter((fav) => fav.idUsuario === user.idUsuario)
      .forEach((fav) => ids.add(fav.idProducto))

    localFavoriteIds.forEach((id) => ids.add(id))
    removedFavoriteIds.forEach((id) => ids.delete(id))

    return ids
  }, [initialFavorites, localFavoriteIds, removedFavoriteIds, user])

  const isFavorite = useCallback(
    (productId: number) => favoriteIds.has(productId),
    [favoriteIds]
  )

  const toggleFavorite = useCallback(
    async (item: BuyerProduct) => {
      if (!user) {
        onLoginRequired?.()
        onNotice?.('Inicia sesión para guardar favoritos.')
        return
      }

      const productId = item.producto.idProducto
      const currentlyFavorite = favoriteIds.has(productId)

      setSavingId(productId)

      // Optimistic update
      if (currentlyFavorite) {
        setRemovedFavoriteIds((prev) => new Set(prev).add(productId))
        setLocalFavoriteIds((prev) => {
          const next = new Set(prev)
          next.delete(productId)
          return next
        })
      } else {
        setLocalFavoriteIds((prev) => new Set(prev).add(productId))
        setRemovedFavoriteIds((prev) => {
          const next = new Set(prev)
          next.delete(productId)
          return next
        })
      }

      try {
        if (currentlyFavorite) {
          await eliminarFavoritoComprador({ idUsuario: user.idUsuario, idProducto: productId })
        } else {
          await guardarFavoritoComprador({ idUsuario: user.idUsuario, idProducto: productId })
        }
        await onReload?.()
      } catch (error) {
        console.error(error)
        // Revert optimistic update on error
        if (currentlyFavorite) {
          setRemovedFavoriteIds((prev) => {
            const next = new Set(prev)
            next.delete(productId)
            return next
          })
        } else {
          setLocalFavoriteIds((prev) => {
            const next = new Set(prev)
            next.delete(productId)
            return next
          })
        }
        onNotice?.('No se pudo actualizar el favorito.')
      } finally {
        setSavingId(null)
      }
    },
    [favoriteIds, user, onLoginRequired, onReload, onNotice]
  )

  return {
    favoriteIds,
    isFavorite,
    toggleFavorite,
    isSaving: savingId,
  }
}
