import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Buscador from '../components/Buscador.jsx';
import CatalogoFiltros from '../components/CatalogoFiltros.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { useCatalogo } from '../hooks/useCatalogo.js';
import {
  resetFiltrosCatalogo,
  setFiltrosCatalogo,
  setPaginaCatalogo,
} from '../../../store/slices/catalogoSlice';
import '../catalogo.css';

const FILTROS_INICIALES = {
  nombre: '',
  categoria: '',
  precioMin: '',
  precioMax: '',
  soloStock: false,
};

const OPCIONES_ORDEN = [
  { valor: 'nombre-asc', etiqueta: 'Nombre: A - Z (por defecto)' },
  { valor: 'nombre-desc', etiqueta: 'Nombre: Z - A' },
  { valor: 'precio-asc', etiqueta: 'Precio: menor a mayor' },
  { valor: 'precio-desc', etiqueta: 'Precio: mayor a menor' },
];

const TAMANO_PAGINA = 6;

/**
 * Pantalla de resultados del catálogo (/catalogo).
 * Consulta el backend real (GET /api/productos y GET /api/categorias) a través de Redux.
 */
function CatalogoPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filtros, setFiltros] = useState(() => ({
    nombre: searchParams.get('nombre') || '',
    categoria: searchParams.get('categoria') || '',
    precioMin: searchParams.get('precioMin') || '',
    precioMax: searchParams.get('precioMax') || '',
    soloStock: searchParams.get('soloStock') === 'true',
  }));

  const [orden, setOrden] = useState(
    () => searchParams.get('orden') || 'nombre-asc'
  );
  const [paginaActual, setPaginaActual] = useState(0);

  // Primero leemos categorías desde el store para mapear nombre de categoría -> categoriaId
  const { categorias } = useCatalogo(null, { autoFetchProductos: false });

  useEffect(() => {
    setFiltros({
      nombre: searchParams.get('nombre') || '',
      categoria: searchParams.get('categoria') || '',
      precioMin: searchParams.get('precioMin') || '',
      precioMax: searchParams.get('precioMax') || '',
      soloStock: searchParams.get('soloStock') === 'true',
    });
    setOrden(searchParams.get('orden') || 'nombre-asc');
    setPaginaActual(0);
  }, [searchParams]);

  const categoriaIdSeleccionada = useMemo(() => {
    if (!filtros.categoria) return null;
    const encontrada = categorias.find(
      (cat) =>
        cat.nombre.toLowerCase() === filtros.categoria.toLowerCase() ||
        String(cat.id) === String(filtros.categoria)
    );
    return encontrada ? encontrada.id : null;
  }, [categorias, filtros.categoria]);

  // Si el usuario seleccionó una categoría por nombre pero aún no llegaron las categorías, esperamos antes de consultar
  const esperandoCategoria = Boolean(filtros.categoria) && categorias.length === 0;

  const { productos, paginacion, cargando, error } = useCatalogo(
    {
      nombre: filtros.nombre,
      categoriaId: categoriaIdSeleccionada,
      precioMin: filtros.precioMin,
      precioMax: filtros.precioMax,
      page: paginaActual,
      size: TAMANO_PAGINA,
    },
    { autoFetchProductos: !esperandoCategoria }
  );

  useEffect(() => {
    dispatch(
      setFiltrosCatalogo({
        nombre: filtros.nombre,
        categoriaId: categoriaIdSeleccionada,
        precioMin: filtros.precioMin,
        precioMax: filtros.precioMax,
        orden,
      })
    );
  }, [dispatch, filtros.nombre, categoriaIdSeleccionada, filtros.precioMin, filtros.precioMax, orden]);

  const sincronizarUrl = (nuevosFiltros, nuevoOrden) => {
    const params = {};
    if (nuevosFiltros.nombre) params.nombre = nuevosFiltros.nombre;
    if (nuevosFiltros.categoria) params.categoria = nuevosFiltros.categoria;
    if (nuevosFiltros.precioMin !== '') params.precioMin = nuevosFiltros.precioMin;
    if (nuevosFiltros.precioMax !== '') params.precioMax = nuevosFiltros.precioMax;
    if (nuevosFiltros.soloStock) params.soloStock = 'true';
    if (nuevoOrden && nuevoOrden !== 'nombre-asc') params.orden = nuevoOrden;
    setSearchParams(params, { replace: true });
  };

  const handleFiltroChange = (campo, valor) => {
    const nuevos = { ...filtros, [campo]: valor };
    setFiltros(nuevos);
    setPaginaActual(0);
    dispatch(setPaginaCatalogo(0));
    sincronizarUrl(nuevos, orden);
  };

  const handleOrdenChange = (e) => {
    const nuevoOrden = e.target.value;
    setOrden(nuevoOrden);
    sincronizarUrl(filtros, nuevoOrden);
  };

  const handleLimpiarFiltros = () => {
    setFiltros(FILTROS_INICIALES);
    setOrden('nombre-asc');
    setPaginaActual(0);
    dispatch(resetFiltrosCatalogo());
    setSearchParams({}, { replace: true });
  };

  const handleCambiarPagina = (nuevaPagina) => {
    setPaginaActual(nuevaPagina);
    dispatch(setPaginaCatalogo(nuevaPagina));
  };

  const hayFiltrosActivos = Boolean(
    filtros.nombre ||
      filtros.categoria ||
      filtros.precioMin !== '' ||
      filtros.precioMax !== '' ||
      filtros.soloStock
  );

  const productosOrdenados = useMemo(() => {
    const filtrados = filtros.soloStock
      ? productos.filter((p) => p.disponibleParaCarrito !== false && p.stock !== 0)
      : productos;

    return [...filtrados].sort((a, b) => {
      switch (orden) {
        case 'nombre-desc':
          return b.nombre.localeCompare(a.nombre, 'es');
        case 'precio-asc':
          return Number(a.precio) - Number(b.precio);
        case 'precio-desc':
          return Number(b.precio) - Number(a.precio);
        case 'nombre-asc':
        default:
          return a.nombre.localeCompare(b.nombre, 'es');
      }
    });
  }, [productos, filtros.soloStock, orden]);

  const totalElements = paginacion?.totalElements ?? productosOrdenados.length;
  const totalPages = Math.max(1, paginacion?.totalPages ?? 1);
  const paginaSegura = Math.min(paginaActual, totalPages - 1);

  return (
    <section className="catalogo-page">
      <header className="catalogo-header">
        <div>
          <p className="catalogo-eyebrow">MARKETPLACE UADE</p>
          <h1>Catálogo de Productos</h1>
          <p className="catalogo-intro">
            Explorá las publicaciones activas, filtrá por categoría o precio y ordená los resultados.
          </p>
        </div>
        <span className="catalogo-count">
          {totalElements} {totalElements === 1 ? 'resultado' : 'resultados'}
        </span>
      </header>

      <div className="catalogo-layout">
        <CatalogoFiltros
          filtros={filtros}
          categorias={categorias}
          onFiltroChange={handleFiltroChange}
          onLimpiarFiltros={handleLimpiarFiltros}
          hayFiltrosActivos={hayFiltrosActivos}
        />

        <div className="catalogo-resultados">
          <div className="catalogo-toolbar">
            <Buscador
              key={filtros.nombre}
              valorInicial={filtros.nombre}
              placeholder="Buscar por nombre..."
              onSearch={(termino) => handleFiltroChange('nombre', termino)}
            />

            <div className="catalogo-orden">
              <label htmlFor="select-orden" className="catalogo-orden__label">
                Ordenar por:
              </label>
              <select
                id="select-orden"
                value={orden}
                onChange={handleOrdenChange}
                className="catalogo-orden__select"
              >
                {OPCIONES_ORDEN.map((op) => (
                  <option key={op.valor} value={op.valor}>
                    {op.etiqueta}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hayFiltrosActivos && (
            <div className="catalogo-chips" aria-label="Filtros aplicados">
              {filtros.nombre && (
                <button
                  type="button"
                  className="catalogo-chip"
                  onClick={() => handleFiltroChange('nombre', '')}
                >
                  Búsqueda: &ldquo;{filtros.nombre}&rdquo; <span>×</span>
                </button>
              )}
              {filtros.categoria && (
                <button
                  type="button"
                  className="catalogo-chip"
                  onClick={() => handleFiltroChange('categoria', '')}
                >
                  Categoría: {filtros.categoria} <span>×</span>
                </button>
              )}
              {filtros.precioMin !== '' && (
                <button
                  type="button"
                  className="catalogo-chip"
                  onClick={() => handleFiltroChange('precioMin', '')}
                >
                  Desde ${Number(filtros.precioMin).toLocaleString('es-AR')} <span>×</span>
                </button>
              )}
              {filtros.precioMax !== '' && (
                <button
                  type="button"
                  className="catalogo-chip"
                  onClick={() => handleFiltroChange('precioMax', '')}
                >
                  Hasta ${Number(filtros.precioMax).toLocaleString('es-AR')} <span>×</span>
                </button>
              )}
              {filtros.soloStock && (
                <button
                  type="button"
                  className="catalogo-chip"
                  onClick={() => handleFiltroChange('soloStock', false)}
                >
                  Disponibles <span>×</span>
                </button>
              )}
            </div>
          )}

          {error ? (
            <div className="catalogo-vacio" role="alert">
              <h2>Error al cargar productos</h2>
              <p>{error}</p>
            </div>
          ) : cargando || esperandoCategoria ? (
            <div className="catalogo-vacio" role="status">
              <p>Cargando productos...</p>
            </div>
          ) : (
            <ProductGrid productos={productosOrdenados} titulo={null} />
          )}

          {!cargando && totalPages > 1 && (
            <nav
              className="catalogo-paginacion"
              aria-label="Paginación de productos"
            >
              <button
                type="button"
                className="catalogo-paginacion__btn"
                disabled={paginaSegura === 0}
                onClick={() => handleCambiarPagina(Math.max(0, paginaSegura - 1))}
              >
                ← Anterior
              </button>
              <span className="catalogo-paginacion__info">
                Página <strong>{paginaSegura + 1}</strong> de{' '}
                <strong>{totalPages}</strong>
              </span>
              <button
                type="button"
                className="catalogo-paginacion__btn"
                disabled={paginaSegura >= totalPages - 1}
                onClick={() =>
                  handleCambiarPagina(Math.min(totalPages - 1, paginaSegura + 1))
                }
              >
                Siguiente →
              </button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}

export default CatalogoPage;
