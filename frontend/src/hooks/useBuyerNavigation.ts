import { useState, useCallback } from 'react'
import type { BuyerScreen, ProfileSection } from '../types/marketplaceView'
import { ANIMATION } from '../constants/marketplace'

interface UseBuyerNavigationOptions {
  onNavigate?: (screen: BuyerScreen) => void
}

export function useBuyerNavigation(options: UseBuyerNavigationOptions = {}) {
  const { onNavigate } = options

  const [screen, setScreen] = useState<BuyerScreen>('home')
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const [profileSection, setProfileSection] = useState<ProfileSection>('orders')
  const [detailTab, setDetailTab] = useState('Descripcion')

  const navigate = useCallback((nextScreen: BuyerScreen) => {
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: ANIMATION.scrollBehavior })
    onNavigate?.(nextScreen)
  }, [onNavigate])

  const openProduct = useCallback((productId: number) => {
    setSelectedProductId(productId)
    setDetailTab('Descripcion')
    navigate('detail')
  }, [navigate])

  const openAccount = useCallback((section: ProfileSection) => {
    setProfileSection(section)
    navigate('orders')
  }, [navigate])

  const goHome = useCallback(() => navigate('home'), [navigate])
  const goCatalog = useCallback(() => navigate('catalog'), [navigate])
  const goCart = useCallback(() => navigate('cart'), [navigate])
  const goCheckout = useCallback(() => navigate('checkout'), [navigate])
  const goOrders = useCallback(() => navigate('orders'), [navigate])

  const setDetailTabValue = useCallback((tab: string) => {
    setDetailTab(tab)
  }, [])

  const selectOrder = useCallback((orderId: number) => {
    setSelectedOrderId(orderId)
  }, [])

  return {
    screen,
    selectedProductId,
    selectedOrderId,
    profileSection,
    detailTab,
    navigate,
    openProduct,
    openAccount,
    goHome,
    goCatalog,
    goCart,
    goCheckout,
    goOrders,
    setDetailTab: setDetailTabValue,
    selectOrder,
  }
}
