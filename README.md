# Marketplace UADE – Frontend (React + Redux Toolkit + Axios)

Aplicación frontend del Trabajo Práctico Obligatorio (TPO) de Aplicaciones Interactivas (UADE), integrada al backend Spring Boot (`back-marketplace`) mediante **Redux Toolkit**, **React Redux** y **Axios**.

---

## Arquitectura y estructura de carpetas

```text
frontend/src/
├── api/
│   ├── axiosClient.js         # Instancia Axios centralizada, interceptor X-Usuario-Id y parseo de errores
│   └── marketplaceApi.js      # Endpoints HTTP agrupados por dominio (auth, catalogo, productos, carrito, ordenes)
├── store/
│   ├── store.js               # configureStore() con reducers por dominio + persistencia reactiva de sesión
│   ├── slices/
│   │   ├── authSlice.js       # Sesión, login, registro y perfil
│   │   ├── catalogoSlice.js   # Listado paginado, filtros, detalle de producto y categorías
│   │   ├── productosSlice.js  # ABM de productos del vendedor, stock e imágenes
│   │   ├── carritoSlice.js    # Gestión del carrito y sincronización con checkout/logout
│   │   └── ordenesSlice.js    # Checkout, historial y detalle de órdenes
│   └── thunks/
│       ├── authThunks.js      # loginUsuario, registrarUsuario, obtenerPerfilUsuario, actualizarPerfilUsuario
│       ├── catalogoThunks.js  # fetchCatalogoProductos, fetchProductoDetalle, fetchCategorias
│       ├── productosThunks.js # fetchProductosVendedor, crear/actualizar/eliminarProducto, stock e imágenes
│       ├── carritoThunks.js   # fetchCarrito, agregar/actualizar/eliminarItemCarrito, vaciarCarrito
│       └── ordenesThunks.js   # ejecutarCheckout, fetchOrdenesUsuario, fetchOrdenDetalle
├── features/
│   ├── auth/                  # Pantallas /login, /registro, /perfil
│   ├── catalogo/              # Pantallas /, /catalogo, /producto/:id
│   ├── productos/             # Pantalla /vendedor (panel de publicaciones)
│   ├── carrito/               # Pantallas /carrito, /checkout
│   └── ordenes/               # Pantallas /ordenes, /ordenes/:id, /ordenes/:id/confirmada
├── layouts/
│   ├── Navbar.jsx             # Barra de navegación reactiva conectada a authSlice y carritoSlice
│   └── Footer.jsx
├── App.jsx                    # Rutas y sincronización inicial del carrito al autenticar
└── main.jsx                   # Integración de <Provider store={store}>
```

---

## Flujo de datos y decisiones técnicas

1. **Store centralizado (`configureStore`)**: combina los 5 slices de dominio (`auth`, `catalogo`, `productos`, `carrito`, `ordenes`) e inyecta el store desde `src/main.jsx` mediante `<Provider store={store}>`.
2. **Capa HTTP centralizada (`src/api/`)**:
   - La URL base se configura vía variable de entorno `VITE_API_BASE_URL` (ver `frontend/.env.example`, por defecto `http://localhost:8080/api`).
   - El interceptor de `axiosClient.js` adjunta automáticamente el header `X-Usuario-Id` (y `Authorization: Bearer` si existe token) en peticiones autenticadas.
   - `extractApiError()` normaliza los errores de Spring Boot (`ErrorResponse`: `message`, `validationErrors` y códigos HTTP) en mensajes claros para la UI.
3. **Operaciones asíncronas (`createAsyncThunk`)**:
   - Todas las llamadas al backend pasan por thunks con `async/await` y `rejectWithValue()`.
   - Cada slice maneja explícitamente las 3 fases (`pending`, `fulfilled`, `rejected`) dentro de `extraReducers`, actualizando `loading`, `error` y los datos del dominio.
   - Coordinación entre slices: al confirmarse `ejecutarCheckout.fulfilled`, `carritoSlice` vacía el carrito automáticamente; al ejecutarse `logout`, se limpian tanto el carrito como las órdenes en memoria.
4. **Componentes React refactorizados**:
   - Todos los módulos leen el estado global con `useSelector()` y disparan acciones con `useDispatch()`.
   - Se eliminaron todos los mocks estáticos (`fetch('/data/...')`) y el estado duplicado de Context API (`CarritoContext`).
   - Cada vista implementa renderizado condicional para estados de carga (`loading`), error (`error`) y vacío.

---

## Mapa de endpoints consumidos

> El backend define `server.servlet.context-path=/api` (`http://localhost:8080/api`), por lo que las rutas relativas de `marketplaceApi.js` corresponden al `@RequestMapping` de cada controller:

| Dominio | Slice / Thunks | Endpoints | Auth (`X-Usuario-Id`) |
|---|---|---|---|
| **Auth y Perfil** | `authSlice` / `authThunks` | `POST /api/auth/login`, `POST /api/auth/register`, `GET/PUT /usuarios/{id}` | Login/Register públicos; Perfil autenticado |
| **Catálogo** | `catalogoSlice` / `catalogoThunks` | `GET /api/productos`, `GET /api/productos/{id}`, `GET /api/categorias` | Público |
| **Productos (Vendedor)** | `productosSlice` / `productosThunks` | `POST /productos`, `PUT/DELETE /productos/{id}`, `PATCH /productos/{id}/stock`, `POST/DELETE /productos/{id}/imagenes` | Requerida |
| **Carrito** | `carritoSlice` / `carritoThunks` | `GET /carrito/usuarios/{usuarioId}`, `POST/DELETE /carrito/usuarios/{usuarioId}/items`, `PUT/DELETE /carrito/usuarios/{usuarioId}/items/{productoId}` | Requerida |
| **Órdenes** | `ordenesSlice` / `ordenesThunks` | `POST /api/carrito/usuarios/{usuarioId}/checkout`, `GET /api/ordenes/usuarios/{usuarioId}`, `GET /api/ordenes/{ordenId}/usuarios/{usuarioId}` | Requerida |

---

## Cómo ejecutar el proyecto completo

### 1. Levantar el backend (`back-marketplace`, rama `acevedoe-feature/catalogo`)
```bash
cd back-marketplace
./mvnw spring-boot:run
```
El servidor inicia en `http://localhost:8080/api` con base H2 en memoria y datos iniciales (`data.sql`).

Usuarios de prueba precargados:
- `jperez@uade.edu.ar` / `cambiar123` (Juan Pérez)
- `mgomez@uade.edu.ar` / `cambiar123` (María Gómez)

### 2. Levantar el frontend (`front-marketplace`, rama `feature/front-catalogo`)
```bash
cd front-marketplace/frontend
cp .env.example .env
npm install
npm run dev
```
La aplicación queda disponible en `http://localhost:5173`.

### 3. Build de producción
```bash
cd front-marketplace/frontend
npm run build
```
