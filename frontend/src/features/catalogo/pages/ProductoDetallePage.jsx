import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProductoGaleria from '../components/ProductoGaleria.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { useProducto } from '../hooks/useCatalogo.js';
import { selectUsuario } from '../../../store/slices/authSlice';
import {
  agregarItemCarrito,
  clearCarritoError,
  selectCarrito,
} from '../../../store/slices/carritoSlice';
import '../catalogo.css';

const PLACEHOLDER_IMAGEN =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="22">Sin imagen disponible</text></svg>';

/**
 * Pantalla de detalle de producto (/producto/:id).
 * Consume GET /api/productos/{id} mediante Redux (`catalogoSlice`)
 * e integra la acción real de agregar al carrito (`carritoSlice`).
 */
function ProductoDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { producto, productos, cargando, error } = useProducto(id);
  const usuario = useSelector(selectUsuario);
  const { mutating: agregandoAlCarrito, error: errorCarrito } = useSelector(selectCarrito);

  const [cantidad, setCantidad] = useState(1);
  const [avisoExito, setAvisoExito] = useState('');

  useEffect(() => {
    setCantidad(1);
    setAvisoExito('');
    dispatch(clearCarritoError());
  }, [dispatch, id]);

  const formatearPrecio = (valor) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(valor);

  const productosRelacionados = useMemo(() => {
    if (!producto) return [];
    return productos
      .filter((p) => Number(p.id) !== Number(producto.id))
      .slice(0, 3);
  }, [producto, productos]);

  if (cargando) {
    return (
      <section className="producto-detalle-page">
        <div className="catalogo-vacio" role="status">
          <p>Cargando detalle del producto...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="producto-detalle-page">
        <div className="catalogo-vacio" role="alert">
          <h2>Error al cargar el producto</h2>
          <p>{error}</p>
          <Link to="/catalogo" className="producto-detalle__volver-btn">
            ← Volver al catálogo
          </Link>
        </div>
      </section>
    );
  }

  if (!producto || producto.activo === false) {
    return (
      <section className="producto-detalle-page">
        <div className="catalogo-vacio">
          <h2>Producto no encontrado</h2>
          <p>
            No encontramos la publicación solicitada o ya no se encuentra activa.
          </p>
          <Link to="/catalogo" className="producto-detalle__volver-btn">
            ← Volver al catálogo
          </Link>
        </div>
      </section>
    );
  }

  const categorias =
    Array.isArray(producto.categorias) && producto.categorias.length > 0
      ? producto.categorias
      : ['General'];

  const imagenesGaleria =
    Array.isArray(producto.imagenes) && producto.imagenes.length > 0
      ? producto.imagenes
      : [producto.imagenPortada || PLACEHOLDER_IMAGEN];

  const disponible =
    Boolean(producto.disponibleParaCarrito) && Number(producto.stock) > 0;

  const handleAgregarAlCarrito = async () => {
    if (!disponible) return;
    if (!usuario?.id) {
      navigate('/login');
      return;
    }

    setAvisoExito('');
    const result = await dispatch(
      agregarItemCarrito({
        usuarioId: usuario.id,
        productoId: producto.id,
        cantidad,
      })
    );

    if (!result.error) {
      setAvisoExito(
        `Se ${cantidad === 1 ? 'agregó' : 'agregaron'} ${cantidad} ${
          cantidad === 1 ? 'unidad' : 'unidades'
        } de "${producto.nombre}" al carrito.`
      );
    }
  };

  const handleComprarAhora = async () => {
    if (!disponible) return;
    if (!usuario?.id) {
      navigate('/login');
      return;
    }

    const result = await dispatch(
      agregarItemCarrito({
        usuarioId: usuario.id,
        productoId: producto.id,
        cantidad,
      })
    );

    if (!result.error) {
      navigate('/checkout');
    }
  };

  return (
    <section className="producto-detalle-page">
      <nav className="producto-detalle__breadcrumb" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link>
        <span>/</span>
        <Link to="/catalogo">Catálogo</Link>
        <span>/</span>
        <Link to={`/catalogo?categoria=${encodeURIComponent(categorias[0])}`}>
          {categorias[0]}
        </Link>
        <span>/</span>
        <span aria-current="page">{producto.nombre}</span>
      </nav>

      <div className="producto-detalle__card">
        <ProductoGaleria imagenes={imagenesGaleria} nombre={producto.nombre} />

        <div className="producto-detalle__info">
          <div className="producto-detalle__badges">
            {categorias.map((cat) => (
              <Link
                key={cat}
                to={`/catalogo?categoria=${encodeURIComponent(cat)}`}
                className="producto-detalle__categoria-pill"
              >
                {cat}
              </Link>
            ))}
          </div>

          <h1 className="producto-detalle__titulo">{producto.nombre}</h1>

          {producto.nombreVendedor && (
            <p className="producto-detalle__vendedor">
              Vendido por <strong>{producto.nombreVendedor}</strong> · Publicación #{producto.id}
            </p>
          )}

          <div className="producto-detalle__bloque-precio">
            <p className="producto-detalle__precio">
              {formatearPrecio(producto.precio)}
            </p>
            <p className="producto-detalle__cuotas">
              Mismo precio en 6 cuotas de {formatearPrecio(Math.round(producto.precio / 6))}
            </p>
          </div>

          <div className="producto-detalle__stock-box">
            <span
              className={`producto-detalle__estado-stock ${
                disponible ? 'is-available' : 'is-empty'
              }`}
            >
              {disponible ? '● Disponible para carrito' : '● Sin stock disponible'}
            </span>
            {disponible && (
              <span className="producto-detalle__unidades">
                ({producto.stock} {producto.stock === 1 ? 'disponible' : 'disponibles'})
              </span>
            )}
          </div>

          {disponible && (
            <div className="producto-detalle__cantidad">
              <label htmlFor="detalle-cantidad">Cantidad:</label>
              <div className="producto-detalle__cantidad-controles">
                <button
                  type="button"
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  disabled={cantidad <= 1 || agregandoAlCarrito}
                  aria-label="Disminuir cantidad"
                >
                  −
                </button>
                <input
                  id="detalle-cantidad"
                  type="number"
                  min="1"
                  max={producto.stock}
                  value={cantidad}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      setCantidad(Math.min(producto.stock, Math.max(1, val)));
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setCantidad((c) => Math.min(producto.stock, c + 1))
                  }
                  disabled={cantidad >= producto.stock || agregandoAlCarrito}
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="producto-detalle__acciones">
            <button
              type="button"
              className="producto-detalle__btn producto-detalle__btn--primario"
              disabled={!disponible || agregandoAlCarrito}
              onClick={handleAgregarAlCarrito}
            >
              {agregandoAlCarrito
                ? 'Agregando...'
                : disponible
                  ? 'Agregar al carrito'
                  : 'Sin stock para agregar'}
            </button>

            <button
              type="button"
              className="producto-detalle__btn producto-detalle__btn--secundario"
              disabled={!disponible || agregandoAlCarrito}
              onClick={handleComprarAhora}
            >
              Comprar ahora
            </button>
          </div>

          {!usuario && (
            <p className="producto-detalle__vendedor">
              Iniciá sesión para agregar productos al carrito o finalizar tu compra.
            </p>
          )}

          {errorCarrito && (
            <div className="producto-detalle__feedback" role="alert">
              <span>⚠ {errorCarrito}</span>
            </div>
          )}

          {avisoExito && (
            <div className="producto-detalle__feedback" role="status">
              <span>
                ✓ {avisoExito} <Link to="/carrito">Ver carrito</Link>
              </span>
            </div>
          )}

          <div className="producto-detalle__descripcion-bloque">
            <h2>Descripción del producto</h2>
            <p>{producto.descripcion}</p>
          </div>

          <dl className="producto-detalle__ficha">
            <div>
              <dt>Vendedor</dt>
              <dd>{producto.nombreVendedor || 'Marketplace UADE'}</dd>
            </div>
            <div>
              <dt>Categorías</dt>
              <dd>{categorias.join(', ')}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{producto.activo ? 'Activo' : 'Inactivo'}</dd>
            </div>
          </dl>
        </div>
      </div>

      {productosRelacionados.length > 0 && (
        <div className="producto-detalle__relacionados">
          <div className="home-seccion__encabezado">
            <div>
              <p className="catalogo-eyebrow">TAMBIÉN TE PUEDE INTERESAR</p>
              <h2 className="home-seccion__titulo">Productos relacionados</h2>
            </div>
            <Link to="/catalogo" className="home-seccion__link">
              Ver catálogo completo →
            </Link>
          </div>
          <ProductGrid productos={productosRelacionados} />
        </div>
      )}
    </section>
  );
}

export default ProductoDetallePage;
