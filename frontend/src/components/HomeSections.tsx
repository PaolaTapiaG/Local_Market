import { CategoryCard } from './ui/composite/CategoryCard'
import { ProductCard } from './ui/composite/ProductCard'
import { SellerCard } from './ui/composite/SellerCard'
import { Button, Badge } from './ui'

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-r from-orange-100 to-orange-50 py-16">
      <div className="mx-auto max-w-7xl px-5">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          {/* Left side - Text */}
          <div>
            <div className="space-y-4">
              <h1 className="text-4xl font-black text-gray-950 leading-tight">
                Mercado Local
              </h1>
              <p className="text-xl font-semibold text-orange-700">
                Marketplace de productos artesanales y locales
              </p>
              <p className="max-w-md text-gray-700">
                Conectamos directamente con productores locales. Hecho a mano. Hecho con corazón.
              </p>

              <div className="flex flex-wrap gap-3 pt-4">
                <Button variant="primary">
                  Explorar productos
                </Button>
                <Button variant="secondary">
                  Soy vendedor
                </Button>
              </div>
            </div>
          </div>

          {/* Right side - Image/Illustration */}
          <div className="flex items-center justify-center">
            <div className="relative aspect-square w-full max-w-sm">
              <div className="absolute inset-0 rounded-3xl bg-orange-200 blur-2xl opacity-40" />
              <div className="relative flex items-center justify-center h-full rounded-3xl bg-white/50 backdrop-blur">
                <span className="text-7xl">🍲</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CategoriesSection({ onCategorySelect }: { onCategorySelect?: (category: string) => void }) {
  const categories = [
    { icon: '🍲', name: 'Artesanías', count: 24 },
    { icon: '🧵', name: 'Textiles', count: 18 },
    { icon: '🏺', name: 'Cerámica', count: 12 },
    { icon: '💍', name: 'Joyería', count: 8 },
    { icon: '🛍️', name: 'Accesorios', count: 15 },
  ]

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-950">Categorías</h2>
          <p className="mt-2 text-gray-600">Explora nuestras colecciones de productos</p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
          {categories.map((category) => (
            <CategoryCard
              key={category.name}
              icon={category.icon}
              name={category.name}
              count={category.count}
              onClick={() => onCategorySelect?.(category.name)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function FeaturedProductsSection() {
  const products = [
    {
      id: '1',
      image: 'https://via.placeholder.com/300x300?text=Ceramica+Andina',
      title: 'Tazón de Cerámica Artesanal',
      category: 'Cerámica',
      price: 'Bs. 120.00',
      originalPrice: 'Bs. 150.00',
      seller: 'Cerámica Andina',
      distance: '2.3 km',
      rating: 4.8,
      badge: <Badge variant="default">-20%</Badge>,
    },
    {
      id: '2',
      image: 'https://via.placeholder.com/300x300?text=Tejido+Tradicional',
      title: 'Chal Tejido a Mano',
      category: 'Textiles',
      price: 'Bs. 250.00',
      seller: 'Tejidos Sol Andino',
      distance: '3.1 km',
      rating: 4.9,
      badge: <Badge variant="default">Nuevo</Badge>,
    },
    {
      id: '3',
      image: 'https://via.placeholder.com/300x300?text=Joyeria+Plata',
      title: 'Pulsera de Plata Pura',
      category: 'Joyería',
      price: 'Bs. 450.00',
      seller: 'Joyería Pachacuti',
      distance: '1.5 km',
      rating: 5.0,
      badge: <Badge variant="orange">Destacado</Badge>,
    },
    {
      id: '4',
      image: 'https://via.placeholder.com/300x300?text=Miel+Organica',
      title: 'Miel Orgánica Local 500g',
      category: 'Alimentos',
      price: 'Bs. 85.00',
      seller: 'Apiario San Miguel',
      distance: '4.2 km',
      rating: 4.7,
    },
  ]

  return (
    <section className="py-12 bg-orange-50/50">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-950">Productos Destacados</h2>
          <p className="mt-2 text-gray-600">Los favoritos de nuestros clientes</p>
        </div>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              image={product.image}
              title={product.title}
              category={product.category}
              price={product.price}
              originalPrice={product.originalPrice}
              seller={product.seller}
              distance={product.distance}
              rating={product.rating}
              badge={product.badge}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function NearestVendorsSection() {
  const sellers = [
    {
      name: 'Cerámica Andina',
      category: 'Cerámica y Barro',
      distance: '2.3 km',
      rating: 4.8,
      products: 28,
    },
    {
      name: 'Tejidos Sol Andino',
      category: 'Textiles Tradicionales',
      distance: '3.1 km',
      rating: 4.9,
      products: 15,
    },
    {
      name: 'Joyería Pachacuti',
      category: 'Joyería y Accesorios',
      distance: '1.5 km',
      rating: 5.0,
      products: 42,
    },
    {
      name: 'Apiario San Miguel',
      category: 'Productos Orgánicos',
      distance: '4.2 km',
      rating: 4.7,
      products: 12,
    },
  ]

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-950">Vendedores Cercanos</h2>
          <p className="mt-2 text-gray-600">Compra en las tiendas más próximas a ti</p>
        </div>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {sellers.map((seller) => (
            <SellerCard
              key={seller.name}
              name={seller.name}
              category={seller.category}
              distance={seller.distance}
              rating={seller.rating}
              products={seller.products}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function CallToActionSection() {
  return (
    <section className="bg-linear-to-r from-orange-600 to-orange-700 py-16 text-white">
      <div className="mx-auto max-w-4xl px-5 text-center">
        <h2 className="text-3xl font-black">¿Eres productor local?</h2>
        <p className="mt-4 text-lg opacity-90">
          Únete a nuestra comunidad y vende tus productos directamente a los clientes
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button variant="secondary" className="bg-white text-orange-600 border-2 border-white hover:bg-orange-50">
            Empezar a vender
          </Button>
          <Button variant="tertiary" className="bg-orange-500/30 text-white hover:bg-orange-500/50">
            Más información
          </Button>
        </div>
      </div>
    </section>
  )
}
