import { useBuyerState } from '../components/buyer/useBuyerState'
import {
  BuyerHeader,
  BuyerHomeScreen,
  BuyerMessagesScreen,
  CartScreen,
  CatalogScreen,
  CheckoutScreen,
  OrdersScreen,
  ProfileScreen,
} from '../components/buyer/ui'
import { ProductDetailPanel } from '../components/buyer/ui/ProductDetailPanel'
import type { BuyerMarketplaceViewProps } from '../components/buyer/types'
import { BUYER_SCREEN } from '../components/buyer/constants'

export function BuyerMarketplaceView({ data, user, backendUnavailable, onReload, onLoginClick, onLogout }: BuyerMarketplaceViewProps) {
  const {
    screen,
    query,
    selectedCategory,
    distanceKm,
    minRating,
    deliveryOnly,
    showFavoritesOnly,
    savingFavoriteId,
    notice,
    buyerLocation,
    locationStatus,
    selectedProduct,
    detailTab,
    cartItems,
    deliveryMode,
    paymentOption,
    paymentResult,
    placingOrder,
    profileSection,
    selectedOrderId,

    filteredProducts,
    favoriteIds,
    nearbyStores,
    cartCount,
    cartTotals,
    orderBundles,
    favoriteProducts,

    setQuery,
    setSelectedCategory,
    setDistanceKm,
    setMinRating,
    setDeliveryOnly,
    setDetailTab,
    setDeliveryMode,
    setPaymentOption,
    setSelectedOrderId,
    setProfileSection,
    navigate,
    openAccount,
    openProduct,
    openProductAndReview,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    toggleSavedCartItem,
    toggleFavorite,
    confirmOrder,
    createReview,
    clearFilters,
    setShowFavoritesOnly,
  } = useBuyerState(data, user, onReload, onLoginClick)

  return (
    <main className="min-h-screen bg-[#fffaf1] px-4 py-4 text-[#2b160e] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1550px]">
        <BuyerHeader
          cartCount={cartCount}
          favoritesCount={favoriteIds.size}
          query={query}
          screen={screen}
          user={user}
          onGoCart={() => navigate(BUYER_SCREEN.CART)}
          onGoHome={() => navigate(BUYER_SCREEN.HOME)}
          onGoCatalog={() => {
            setShowFavoritesOnly(false)
            navigate(BUYER_SCREEN.CATALOG)
          }}
          onGoFavorites={() => {
            if (user) {
              openAccount('favorites')
            } else {
              onLoginClick?.()
            }
          }}
          onGoMessages={() => {
            if (user) {
              navigate(BUYER_SCREEN.MESSAGES)
            } else {
              onLoginClick?.()
            }
          }}
          onGoProfile={() => {
            if (user) {
              openAccount('profile')
            } else {
              onLoginClick?.()
            }
          }}
          onLoginClick={onLoginClick}
          onLogout={onLogout}
          onQueryChange={setQuery}
        />

        {notice ? (
          <div className="mb-4 rounded-xl border border-[#e0c2ad] bg-[#fff4e6] px-5 py-3 text-sm font-black text-[#6b3b24] shadow-sm">
            {notice}
          </div>
        ) : null}

        {screen === BUYER_SCREEN.HOME && (
          <BuyerHomeScreen
            featuredProducts={filteredProducts.slice(0, 6)}
            nearbyStores={nearbyStores}
            favoriteIds={favoriteIds}
            savingFavoriteId={savingFavoriteId}
            onAddToCart={addToCart}
            onOpenProduct={openProduct}
            onReviewProduct={openProductAndReview}
            onToggleFavorite={toggleFavorite}
            onGoCatalog={() => navigate(BUYER_SCREEN.CATALOG)}
            onExploreCategory={(category) => {
              setSelectedCategory(category)
              navigate(BUYER_SCREEN.CATALOG)
            }}
          />
        )}

        {screen === BUYER_SCREEN.CATALOG && (
          <CatalogScreen
            products={filteredProducts}
            nearbyStores={nearbyStores}
            favoriteIds={favoriteIds}
            savingFavoriteId={savingFavoriteId}
            selectedCategory={selectedCategory}
            distanceKm={distanceKm}
            minRating={minRating}
            deliveryOnly={deliveryOnly}
            isFavoritesOnly={showFavoritesOnly}
            buyerLocation={buyerLocation}
            locationStatus={locationStatus}
            backendUnavailable={backendUnavailable}
            onAddToCart={addToCart}
            onOpenProduct={openProduct}
            onReviewProduct={openProductAndReview}
            onToggleFavorite={toggleFavorite}
            onSelectCategory={setSelectedCategory}
            onSetDistanceKm={setDistanceKm}
            onSetMinRating={setMinRating}
            onSetDeliveryOnly={setDeliveryOnly}
            onClearFavoritesOnly={() => {
              setShowFavoritesOnly(false)
              clearFilters()
            }}
          />
        )}

        {screen === BUYER_SCREEN.DETAIL && selectedProduct && (
          <ProductDetailPanel
            product={selectedProduct}
            activeTab={detailTab}
            reviews={data.resenas.filter(
              (review) =>
                review.idProducto === selectedProduct.producto.idProducto ||
                review.idTienda === selectedProduct.tienda.idTienda,
            )}
            isFavorite={favoriteIds.has(selectedProduct.producto.idProducto)}
            onTabChange={setDetailTab}
            onGoBack={() => navigate(BUYER_SCREEN.CATALOG)}
            onToggleFavorite={() => toggleFavorite(selectedProduct)}
            onAddToCart={(quantity) => addToCart(selectedProduct, quantity, true)}
            onCreateReview={createReview}
            canReview={Boolean(user)}
          />
        )}

        {screen === BUYER_SCREEN.CART && (
          <CartScreen
            cartItems={cartItems}
            cartTotals={cartTotals}
            deliveryMode={deliveryMode}
            onDeliveryModeChange={setDeliveryMode}
            onQuantityChange={updateCartQuantity}
            onRemoveItem={removeFromCart}
            onToggleSavedItem={toggleSavedCartItem}
            onCheckout={() => navigate(BUYER_SCREEN.CHECKOUT)}
            onContinueShopping={() => navigate(BUYER_SCREEN.CATALOG)}
          />
        )}

        {screen === BUYER_SCREEN.CHECKOUT && (
          <CheckoutScreen
            cartItems={cartItems}
            cartTotals={cartTotals}
            deliveryMode={deliveryMode}
            paymentOption={paymentOption}
            placingOrder={placingOrder}
            onDeliveryModeChange={setDeliveryMode}
            onPaymentOptionChange={setPaymentOption}
            onConfirmOrder={confirmOrder}
            onBackToCart={() => navigate(BUYER_SCREEN.CART)}
          />
        )}

        {screen === BUYER_SCREEN.ORDERS && (
          <OrdersScreen
            data={data}
            orders={orderBundles}
            selectedOrderId={selectedOrderId}
            paymentResult={paymentResult}
            buyerLocation={buyerLocation}
            onSelectOrder={setSelectedOrderId}
            onRefresh={onReload}
          />
        )}

        {screen === BUYER_SCREEN.PROFILE && user && (
          <ProfileScreen
            data={data}
            user={user}
            activeSection={profileSection}
            favoriteProducts={favoriteProducts}
            orders={orderBundles}
            onSectionChange={setProfileSection}
            onOpenOrders={() => navigate(BUYER_SCREEN.ORDERS)}
            onOpenFavorites={() => {
              setShowFavoritesOnly(true)
              navigate(BUYER_SCREEN.CATALOG)
            }}
          />
        )}

        {screen === BUYER_SCREEN.MESSAGES && user && (
          <BuyerMessagesScreen data={data} user={user} orders={orderBundles} />
        )}
      </div>
    </main>
  )
}
