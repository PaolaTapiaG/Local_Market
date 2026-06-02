# Mercado Local — Marketplace de artesanías y productos locales

Sistema web de comercio electrónico multivendedor para la publicación, búsqueda y compra de artesanías y productos locales. El proyecto incluye autenticación de usuarios, panel de comprador, panel de vendedor, geolocalización, carrito de compras, gestión de pedidos, pagos locales simulados y una arquitectura organizada por capas.

## Tabla de contenidos

* Descripción del proyecto
* Funcionalidades principales
* Estructura del proyecto
* Arquitectura del sistema
* Patrones de diseño aplicados
* Reutilización de componentes
* Refactorización aplicada
* Pruebas de calidad
* Tecnologías utilizadas
* Cómo ejecutar el proyecto
* Despliegue
* Autora

## Descripción del proyecto

**Mercado Local** es un marketplace orientado a artesanos, pequeños productores y vendedores locales. El sistema permite que los vendedores publiquen productos, administren su tienda, gestionen pedidos, actualicen imágenes de productos y revisen información relacionada con ventas y pagos.

Desde el lado del comprador, la plataforma permite explorar productos locales, consultar vendedores cercanos mediante mapas, agregar productos al carrito, realizar pedidos y simular pagos locales mediante QR, transferencia simulada o efectivo contra entrega.

El proyecto fue desarrollado como parte de una actividad académica de Ingeniería de Software, aplicando buenas prácticas como arquitectura por capas, reutilización de componentes, refactorización, patrones de diseño y pruebas de calidad.

## Funcionalidades principales

### Comprador

* Registro e inicio de sesión.
* Vista de productos disponibles.
* Búsqueda de productos y tiendas.
* Catálogo de productos locales.
* Carrito de compras.
* Checkout de pedido.
* Pago local simulado mediante QR.
* Visualización del resumen de compra.
* Seguimiento de pedidos.
* Mensajes con vendedores.
* Registro de reseñas.
* Consulta de ubicación mediante mapas.

### Vendedor

* Registro como vendedor.
* Registro de datos de tienda.
* Panel principal del vendedor.
* Gestión de productos.
* Publicación y edición de productos.
* Subida de imágenes de productos.
* Gestión de pedidos recibidos.
* Actualización de estados de pedido.
* Visualización de pagos y transacciones.
* Configuración de perfil de tienda.
* Gestión de ubicación de la tienda.
* Visualización de reseñas, clientes y mensajes.

### Sistema

* API REST con ASP.NET Core.
* Persistencia con PostgreSQL.
* Capa de dominio con entidades principales.
* Repositorios con Entity Framework Core.
* Servicios de aplicación.
* Servicios de geolocalización.
* Generación de QR local simulado.
* Pruebas unitarias, integración y aceptación.

## Estructura del proyecto

```txt
Practica2/
├── Api/                                      # Proyecto principal de API ASP.NET Core
│   ├── Properties/
│   │   └── launchSettings.json
│   │
│   ├── wwwroot/                             # Archivos públicos
│   │
│   ├── Controllers/                         # Controladores HTTP
│   │   ├── AdminDataController.cs
│   │   ├── AuthContracts.cs
│   │   ├── AuthController.cs
│   │   ├── CheckoutController.cs
│   │   ├── GeolocationController.cs
│   │   ├── LocationsController.cs
│   │   ├── MarketplaceController.cs
│   │   ├── PaymentsController.cs
│   │   ├── PortalBuyerController.cs
│   │   ├── PortalBuyerFeedbackController.cs
│   │   ├── PortalContracts.cs
│   │   ├── PortalController.cs
│   │   ├── PortalSellerController.cs
│   │   ├── PortalSellerImagesController.cs
│   │   └── PortalSellerOrdersController.cs
│   │
│   ├── Extensions/
│   │   └── ServiceCollectionExtensions.cs
│   │
│   ├── Mappers/
│   │   └── ProductPublicationRequestMapper.cs
│   │
│   ├── Middleware/
│   │   └── ApiExceptionMiddleware.cs
│   │
│   ├── Services/
│   │   ├── HttpReceiptUrlBuilder.cs
│   │   ├── ImageStorageService.cs
│   │   ├── IPasswordHasher.cs
│   │   ├── IReceiptUrlBuilder.cs
│   │   ├── PaymentDocumentRenderer.cs
│   │   ├── PortalCheckoutPersistence.cs
│   │   ├── PortalCheckoutService.cs
│   │   ├── ProductImageUploadService.cs
│   │   ├── SellerOrderStatusWorkflow.cs
│   │   └── Sha256PasswordHasher.cs
│   │
│   ├── Startup/
│   ├── Api.http
│   ├── api-run.err.log
│   ├── api-run.out.log
│   ├── appsettings.json
│   └── Program.cs
│
├── Api.Tests/                               # Pruebas de la API
│   ├── AcceptanceFlowTests.cs
│   ├── AssemblyInfo.cs
│   ├── BuyerFeedbackEndpointsTests.cs
│   ├── CatalogEndpointsTests.cs
│   ├── CheckoutEndpointsTests.cs
│   ├── CheckoutEndpointTestSupport.cs
│   ├── HttpResponseAssertions.cs
│   ├── MarketplaceApiFactory.cs
│   ├── PortalOrderFlowTests.cs
│   ├── SellerProductEditingTests.cs
│   ├── SellerProductImageTests.cs
│   └── TestDtos.cs
│
├── Application/                             # Capa de aplicación
│   ├── Contracts/                           # Interfaces de servicios y repositorios
│   │   ├── IGeolocationService.cs
│   │   ├── ILocalPaymentGateway.cs
│   │   ├── IMarketplaceRepository.cs
│   │   ├── IPaymentTransactionRepository.cs
│   │   └── IProductPublicationRepository.cs
│   │
│   ├── DTOs/                                # Objetos de transferencia de datos
│   │   ├── CreatePaymentRequest.cs
│   │   ├── CreatePaymentResponse.cs
│   │   ├── GeocodingResultDto.cs
│   │   ├── MarketplaceItemDto.cs
│   │   ├── MarketplaceSearchRequest.cs
│   │   ├── MarketplaceSearchResponse.cs
│   │   ├── NearbyProductsByLocationRequest.cs
│   │   └── ProductPublicationDraft.cs
│   │
│   ├── Services/                            # Servicios de aplicación
│   │   ├── CheckoutService.cs
│   │   ├── DeliveryCostCalculator.cs
│   │   ├── DeliveryEstimatorService.cs
│   │   ├── DeliveryTypeNormalizer.cs
│   │   ├── ICheckoutService.cs
│   │   ├── IDeliveryCostCalculator.cs
│   │   ├── IDeliveryTypeNormalizer.cs
│   │   ├── IGeolocationFacade.cs
│   │   ├── IMarketplaceDiscoveryService.cs
│   │   ├── IPaymentReferenceBuilder.cs
│   │   ├── IQrGenerationService.cs
│   │   ├── LocalQrImageService.cs
│   │   ├── MarketplaceDiscoveryService.cs
│   │   ├── PaymentReferenceBuilder.cs
│   │   ├── ProductPublicationDefaults.cs
│   │   ├── ProductPublicationPolicy.cs
│   │   ├── ProductPublicationService.cs
│   │   ├── ProductPublicationValidation.cs
│   │   └── StringUtilities.cs
│   │
│   ├── DependencyInjection.cs
│   └── DomainConstants.cs
│
├── Application.Tests/                       # Pruebas de la capa de aplicación
│   ├── CheckoutServiceTests.cs
│   ├── DeliveryEstimatorServiceTests.cs
│   ├── GeolocationTests.cs
│   ├── LocalPaymentTests.cs
│   ├── MarketplaceDiscoveryServiceTests.cs
│   ├── OrderStatusTests.cs
│   ├── ProductPublicationServiceTests.cs
│   ├── ProductPublicationValidationTests.cs
│   ├── ShoppingCartTests.cs
│   └── StockTests.cs
│
├── Dominio/                                 # Capa de dominio
│   ├── Entities/
│   │   ├── DeliveryEstimate.cs
│   │   ├── GeoPoint.cs
│   │   ├── Order.cs
│   │   ├── OrderStates.cs
│   │   ├── PaymentConfirmation.cs
│   │   ├── PaymentOrder.cs
│   │   ├── PaymentTransaction.cs
│   │   ├── Product.cs
│   │   ├── ShoppingCart.cs
│   │   ├── Stock.cs
│   │   └── Vendor.cs
│   │
│   └── Utils/
│       └── GeoCalculator.cs
│
├── Infraestructura/                         # Capa de infraestructura y persistencia
│   ├── Migrations/
│   │
│   ├── Options/
│   │   ├── LocalQrPaymentOptions.cs
│   │   └── OpenStreetMapOptions.cs
│   │
│   ├── Persistence/
│   │   ├── Migrations/
│   │   ├── MarketplacePgDbContext.cs
│   │   ├── MarketplacePgEntities.cs
│   │   ├── MarketplacePgModelConfiguration.cs
│   │   ├── PgIdCodec.cs
│   │   ├── PortalPostgresBaseSeed.cs
│   │   ├── PortalPostgresInitializer.cs
│   │   ├── PortalPostgresSchema.cs
│   │   ├── PortalPostgresStatusNormalization.cs
│   │   └── PortalTarijaCatalogSeed.cs
│   │
│   ├── Repositories/
│   │   ├── EfMarketplaceRepository.cs
│   │   ├── EfPaymentTransactionRepository.cs
│   │   └── EfProductPublicationRepository.cs
│   │
│   └── Services/
│       ├── LocalQrPaymentGateway.cs
│       └── NominatimGeolocationService.cs
│
└── frontend/                                # Aplicación React + Vite
    ├── public/
    ├── src/
    │   ├── assets/
    │   │
    │   ├── components/
    │   │   ├── auth/
    │   │   │   ├── authViewUtils.ts
    │   │   │   ├── LoginForm.tsx
    │   │   │   ├── RegisterForm.tsx
    │   │   │   └── SellerRegisterFields.tsx
    │   │   │
    │   │   ├── buyer/
    │   │   │   ├── constants.ts
    │   │   │   ├── types.ts
    │   │   │   ├── useBuyerActions.ts
    │   │   │   ├── useBuyerDerivedState.ts
    │   │   │   ├── useBuyerState.ts
    │   │   │   └── utils.ts
    │   │   │
    │   │   ├── checkout/
    │   │   │   ├── DeliveryTimeInfo.tsx
    │   │   │   ├── EmptyState.tsx
    │   │   │   ├── PaymentButton.tsx
    │   │   │   ├── PaymentResult.tsx
    │   │   │   ├── PriceSummary.tsx
    │   │   │   └── ProductSummary.tsx
    │   │   │
    │   │   ├── messages/
    │   │   │   └── ConversationPanel.tsx
    │   │   │
    │   │   ├── portal/
    │   │   │   ├── DataTable.tsx
    │   │   │   ├── MetricCard.tsx
    │   │   │   ├── PanelLayout.tsx
    │   │   │   ├── RoleSelector.tsx
    │   │   │   └── StatusBadge.tsx
    │   │   │
    │   │   ├── seller/
    │   │   │   ├── BestProductsCard.tsx
    │   │   │   ├── CategoryChart.tsx
    │   │   │   ├── CategorySalesCard.tsx
    │   │   │   ├── DeliveryPoliciesCard.tsx
    │   │   │   ├── EarningsChart.tsx
    │   │   │   ├── InventoryLowCard.tsx
    │   │   │   ├── MetricCard.tsx
    │   │   │   ├── MiniMap.tsx
    │   │   │   ├── OrderDetailPanel.tsx
    │   │   │   ├── OrdersTable.tsx
    │   │   │   ├── OrderStatusBadge.tsx
    │   │   │   ├── OrderSummaryCard.tsx
    │   │   │   ├── OrderTimeline.tsx
    │   │   │   ├── PaymentMethodsChart.tsx
    │   │   │   ├── PaymentMetricCard.tsx
    │   │   │   ├── PaymentStatusBadge.tsx
    │   │   │   ├── ProductFormDrawer.tsx
    │   │   │   ├── ProductStatusBadge.tsx
    │   │   │   ├── ProductTable.tsx
    │   │   │   ├── QuickActionsCard.tsx
    │   │   │   ├── RecentOrdersTable.tsx
    │   │   │   ├── SalesChart.tsx
    │   │   │   ├── ScheduleCard.tsx
    │   │   │   ├── SellerHeader.tsx
    │   │   │   ├── SellerIcon.tsx
    │   │   │   ├── SellerPanelShell.tsx
    │   │   │   ├── SellerQrPaymentCard.tsx
    │   │   │   ├── SellerSidebar.tsx
    │   │   │   ├── ServicePreferencesCard.tsx
    │   │   │   ├── SettlementDetailPanel.tsx
    │   │   │   ├── StockBadge.tsx
    │   │   │   ├── StoreInsightCard.tsx
    │   │   │   ├── StoreLocationMap.tsx
    │   │   │   ├── StoreProfileCard.tsx
    │   │   │   ├── TransactionsTable.tsx
    │   │   │   └── VerificationDocumentsCard.tsx
    │   │   │
    │   │   └── ui/
    │   │       ├── CheckoutSummaryCard.tsx
    │   │       ├── HomeSections.tsx
    │   │       ├── LocationPickerMap.tsx
    │   │       ├── MarketplaceHeader.tsx
    │   │       └── MarketplaceSearchBar.tsx
    │   │
    │   ├── constants/
    │   ├── data/
    │   ├── hooks/
    │   ├── mappers/
    │   ├── services/
    │   ├── test/
    │   ├── theme/
    │   ├── types/
    │   ├── utils/
    │   ├── views/
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── styles.css
    │
    ├── package.json
    ├── vite.config.ts
    └── index.html
```

## Arquitectura del sistema

El sistema utiliza una arquitectura por capas para separar responsabilidades y facilitar el mantenimiento.

```txt
Vista React
   ↓
API ASP.NET Core
   ↓
Capa de aplicación
   ↓
Dominio
   ↓
Infraestructura
   ↓
PostgreSQL
```

### Vista React

Contiene las pantallas, componentes visuales, hooks, servicios frontend y lógica de interacción del usuario. Incluye módulos para autenticación, comprador, vendedor, checkout, mensajes, mapas y componentes reutilizables.

### API ASP.NET Core

Expone los endpoints del sistema mediante controladores. Se encarga de recibir solicitudes HTTP, validar datos, llamar a servicios y devolver respuestas al frontend.

### Capa de aplicación

Contiene la lógica de negocio del sistema. Aquí se gestionan procesos como checkout, publicación de productos, cálculo de costos de entrega, pagos locales simulados, geolocalización, normalización de datos y validaciones.

### Dominio

Contiene las entidades principales y reglas centrales del negocio, como productos, pedidos, pagos, carrito, stock, vendedor y cálculo geográfico.

### Infraestructura

Contiene la conexión a PostgreSQL, configuración de Entity Framework Core, repositorios, servicios externos, inicialización de datos y normalización de estados.

## Patrones de diseño aplicados

### 1. Repository

Se aplica para separar la lógica de acceso a datos de la lógica de negocio.

**Ubicación:**

```txt
Application/Contracts/IMarketplaceRepository.cs
Application/Contracts/IPaymentTransactionRepository.cs
Application/Contracts/IProductPublicationRepository.cs
Infraestructura/Repositories/EfMarketplaceRepository.cs
Infraestructura/Repositories/EfPaymentTransactionRepository.cs
Infraestructura/Repositories/EfProductPublicationRepository.cs
```

**Justificación:**

Permite desacoplar los servicios de aplicación de Entity Framework Core, facilitando mantenimiento, pruebas y reutilización.

### 2. Facade

Se aplica para simplificar procesos complejos como el checkout.

**Ubicación:**

```txt
Api/Services/PortalCheckoutService.cs
Api/Services/PortalCheckoutPersistence.cs
Application/Services/CheckoutService.cs
```

**Justificación:**

Permite centralizar operaciones relacionadas con carrito, pedido, stock, entrega y pago en servicios especializados.

### 3. Strategy

Se aplica para manejar variaciones en el cálculo de costos de entrega.

**Ubicación:**

```txt
Application/Services/DeliveryCostCalculator.cs
Application/Services/DeliveryEstimatorService.cs
Application/Services/DeliveryTypeNormalizer.cs
```

**Justificación:**

Permite modificar o extender la forma de calcular entregas sin afectar el resto del sistema.

### 4. Factory Method

Se utiliza en la generación de referencias, comprobantes o flujos relacionados con pagos locales simulados.

**Ubicación:**

```txt
Application/Services/PaymentReferenceBuilder.cs
Infraestructura/Services/LocalQrPaymentGateway.cs
Api/Services/PaymentDocumentRenderer.cs
```

**Justificación:**

Permite crear objetos o resultados de pago según el método seleccionado, evitando condicionales extensos.

### 5. State

Se aplica para representar y controlar los estados de pedidos, pagos, stock y transacciones.

**Ubicación:**

```txt
Dominio/Entities/OrderStates.cs
Application/DomainConstants.cs
Api/Services/SellerOrderStatusWorkflow.cs
```

**Justificación:**

Permite controlar transiciones de estado como pendiente, pagado, aceptado, entregado o cancelado de forma más ordenada.

## Reutilización de componentes

### Frontend

El frontend reutiliza componentes visuales en distintas pantallas del comprador y vendedor:

```txt
MarketplaceHeader
MarketplaceSearchBar
CheckoutSummaryCard
MetricCard
StatusBadge
DataTable
ConversationPanel
ProductTable
OrdersTable
OrderStatusBadge
PaymentStatusBadge
SellerHeader
SellerSidebar
MiniMap
StoreLocationMap
```

### Hooks reutilizables

```txt
useBuyerActions
useBuyerState
useBuyerDerivedState
```

Estos hooks permiten separar la lógica de estado y acciones del comprador, evitando duplicación dentro de las vistas.

### Servicios reutilizables en backend

```txt
CheckoutService
DeliveryCostCalculator
DeliveryEstimatorService
DeliveryTypeNormalizer
MarketplaceDiscoveryService
PaymentReferenceBuilder
ProductPublicationService
ProductPublicationValidation
LocalQrImageService
```

### Repositorios reutilizables

```txt
EfMarketplaceRepository
EfPaymentTransactionRepository
EfProductPublicationRepository
```

Estos repositorios permiten centralizar consultas y operaciones de persistencia.

## Refactorización aplicada

Durante el desarrollo se identificaron malos olores de código como métodos extensos, controladores con demasiadas responsabilidades y uso de cadenas de texto para representar estados.

### Técnicas aplicadas

### Extract Method

Se aplicó para dividir métodos largos en operaciones más pequeñas y comprensibles.

**Ejemplo:**

```txt
Antes: un método concentraba validaciones, creación de pedido, cálculo de envío y generación de pago.
Después: se separaron validaciones, cálculo de costos, persistencia y generación de referencia de pago.
```

### Extract Class

Se aplicó para mover responsabilidades desde controladores hacia servicios especializados.

**Ejemplo:**

```txt
PortalCheckoutService
PortalCheckoutPersistence
ProductImageUploadService
SellerOrderStatusWorkflow
DeliveryCostCalculator
```

### Replace Magic Strings with Constants

Se aplicó para centralizar estados y valores repetidos.

**Ejemplo:**

```txt
ACTIVO
ACTIVA
PENDIENTE
PAGADO
APROBADO
ENTREGADO
CERRADA
EXPIRADA
```

Estos valores se gestionan desde `DomainConstants.cs` y clases relacionadas.

## Pruebas de calidad

El proyecto contiene pruebas para validar comportamiento de API, aplicación y reglas de negocio.

### Pruebas en Api.Tests

```txt
AcceptanceFlowTests
BuyerFeedbackEndpointsTests
CatalogEndpointsTests
CheckoutEndpointsTests
PortalOrderFlowTests
SellerProductEditingTests
SellerProductImageTests
```

Estas pruebas validan endpoints, flujos del comprador, pedidos, catálogo y edición de productos por parte del vendedor.

### Pruebas en Application.Tests

```txt
CheckoutServiceTests
DeliveryEstimatorServiceTests
GeolocationTests
LocalPaymentTests
MarketplaceDiscoveryServiceTests
OrderStatusTests
ProductPublicationServiceTests
ProductPublicationValidationTests
ShoppingCartTests
StockTests
```

Estas pruebas verifican reglas de negocio como stock, carrito, publicación de productos, pagos locales, geolocalización y cálculo de entrega.

## Tecnologías utilizadas

### Backend

* ASP.NET Core
* C#
* Entity Framework Core
* PostgreSQL
* Npgsql
* Swagger
* xUnit

### Frontend

* React
* Vite
* TypeScript
* CSS
* Leaflet / OpenStreetMap
* Fetch API

### Herramientas

* Visual Studio
* Visual Studio Code
* Git
* GitHub
* Microsoft Project
* Vercel

## Cómo ejecutar el proyecto

### Requisitos

* .NET 8 SDK
* Node.js 20+
* npm
* PostgreSQL
* Git

### Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
cd Practica2
```

### Ejecutar backend

Desde la carpeta del proyecto API:

```bash
cd Api
dotnet restore
dotnet build
dotnet run
```

La API estará disponible en:

```txt
http://localhost:5169
```

Swagger estará disponible en:

```txt
http://localhost:5169/swagger
```

### Ejecutar frontend

Desde la carpeta del frontend:

```bash
cd frontend
npm install
npm run dev
```

La aplicación estará disponible en:

```txt
http://localhost:5173
```

## Configuración de base de datos

La cadena de conexión se configura en:

```txt
Api/appsettings.json
```

## Comandos útiles

### Backend

```bash
dotnet restore
dotnet build
dotnet run
```

### Frontend

```bash
npm install
npm run dev
npm run build
```

### Pruebas

```bash
dotnet test
```

### Git

```bash
git status
git add .
git commit -m "Actualizar proyecto Mercado Local"
git push origin main
```
## Despliegue del sistema

El sistema fue desplegado utilizando servicios en la nube para separar frontend, backend y base de datos.

### URLs del proyecto

* Frontend: https://local-market-neon.vercel.app
* Backend API: https://localmarket-production-426e.up.railway.app
* Endpoint de prueba: https://localmarket-production-426e.up.railway.app/api/portal/resumen

### Arquitectura de despliegue

* Frontend React/Vite desplegado en Vercel.
* Backend ASP.NET Core desplegado en Railway mediante Dockerfile.
* Base de datos PostgreSQL alojada en Railway.
* La conexión entre frontend y backend se realiza mediante la variable de entorno `VITE_API_BASE_URL`.
* La conexión entre backend y PostgreSQL se realiza mediante variables de entorno en Railway.

### Variables de entorno principales

Frontend en Vercel:

```env
VITE_API_BASE_URL=https://localmarket-production-426e.up.railway.app/api
```

Backend en Railway:

```env
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://+:${PORT}
ConnectionStrings__MarketplacePostgres=Configurada en Railway
```

## Autora

**Tapia Gareca Paola Andrea**

Proyecto desarrollado para la materia de Implementación de Sistemas / Ingeniería de Software.

## Licencia

Este proyecto fue desarrollado con fines académicos.
