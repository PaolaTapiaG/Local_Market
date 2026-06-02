import { HomeHero, CategoriesSection, FeaturedProductsSection, NearestVendorsSection, CallToActionSection } from '../components/HomeSections'

export function HomeView() {
  return (
    <main className="min-h-screen bg-white">
      <HomeHero />
      <CategoriesSection />
      <FeaturedProductsSection />
      <NearestVendorsSection />
      <CallToActionSection />
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-5">
          <div className="grid gap-8 md:grid-cols-4 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Mercado Local</h3>
              <p className="text-gray-400 text-sm">
                Conectando productores locales con clientes comprometidos con la calidad y la tradición.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Navegación</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-500 transition">Explorar</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Categorías</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Vendedores</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Ofertas</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Para Vendedores</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-500 transition">Empezar a vender</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Centro de ayuda</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Comisiones</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Mi tienda</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-500 transition">Términos de Uso</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Privacidad</a></li>
                <li><a href="#" className="hover:text-orange-500 transition">Contacto</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>© 2024 Mercado Local. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
