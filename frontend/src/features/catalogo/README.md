# Feature: Catálogo Público (Enzo)

Pantalla de inicio (Home), catálogo con búsqueda/filtros/ordenamiento y detalle de producto con galería. Rama `feature/front-catalogo`.

## Pantallas

| Pantalla | Componente | Ruta | Endpoint consumido (vía Redux + Axios) |
|---|---|---|---|
| Home / Destacados | `HomePage` | `/` | `GET /api/categorias` y `GET /api/productos` |
| Resultados y Filtros | `CatalogoPage` | `/catalogo` | `GET /api/productos?nombre=&categoriaId=&precioMin=&precioMax=&page=&size=` |
| Detalle del Producto | `ProductoDetallePage` | `/producto/:id` | `GET /api/productos/{id}` + `POST /carrito/usuarios/{usuarioId}/items` |

## Integración con Redux Toolkit

- **Thunks (`src/store/thunks/catalogoThunks.js`)**:
  - `fetchCatalogoProductos`: consulta paginada y filtrada contra `CatalogoController`.
  - `fetchProductoDetalle`: consulta el detalle completo (`ProductoResponse`) por ID.
  - `fetchCategorias`: obtiene las categorías disponibles para filtros y Home.
- **Slice (`src/store/slices/catalogoSlice.js`)**:
  - Gestiona `productos`, `categorias`, `productoDetalle`, `paginacion`, `filtros`, `loading`, `loadingCategorias`, `loadingDetalle`, `error` y `errorDetalle`.
  - Maneja las 3 fases (`pending`, `fulfilled`, `rejected`) en `extraReducers`.
- **Hooks (`hooks/useCatalogo.js`)**:
  - `useCatalogo()` y `useProducto(id)` conectan las vistas al store mediante `useSelector()` y `useDispatch()`, eliminando el acceso a mocks estáticos.
- **Acciones de compra (`ProductoDetallePage`)**:
  - "Agregar al carrito" y "Comprar ahora" despachan `agregarItemCarrito` sobre `carritoSlice`, actualizando el contador del `Navbar` y navegando al checkout cuando corresponde.
