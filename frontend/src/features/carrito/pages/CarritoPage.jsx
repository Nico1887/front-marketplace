import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';
import { selectUsuario } from '../../../store/slices/authSlice';
import {
  actualizarCantidadCarrito,
  eliminarItemCarrito,
  fetchCarrito,
  selectCarrito,
  vaciarCarrito,
} from '../../../store/slices/carritoSlice';

const PLACEHOLDER_ITEM =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="12">Producto</text></svg>';

export default function CarritoPage() {
  const dispatch = useDispatch();
  const usuario = useSelector(selectUsuario);
  const { items, total, loading, mutating, error } = useSelector(selectCarrito);

  useEffect(() => {
    if (usuario?.id) {
      dispatch(fetchCarrito(usuario.id));
    }
  }, [dispatch, usuario?.id]);

  const formatearPrecio = (precio) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(Number(precio || 0));

  if (!usuario?.id) {
    return (
      <main className="carrito-page">
        <div className="carrito-empty">
          <h2>Iniciá sesión para ver tu carrito</h2>
          <p>Necesitás estar autenticado para guardar productos y finalizar tu compra.</p>
          <Link to="/login">Ir a iniciar sesión</Link>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="carrito-page">
        <p role="status">Cargando el carrito...</p>
      </main>
    );
  }

  const handleActualizarCantidad = (productoId, cantidad) => {
    const cantidadValida = Math.max(1, Math.floor(Number(cantidad) || 1));
    dispatch(
      actualizarCantidadCarrito({
        usuarioId: usuario.id,
        productoId,
        cantidad: cantidadValida,
      })
    );
  };

  const handleEliminar = (productoId) => {
    dispatch(eliminarItemCarrito({ usuarioId: usuario.id, productoId }));
  };

  const handleVaciar = () => {
    dispatch(vaciarCarrito(usuario.id));
  };

  return (
    <main className="carrito-page">
      <header className="carrito-header">
        <div>
          <p className="carrito-eyebrow">MARKETPLACE UADE</p>
          <h1>Carrito</h1>
          <p className="carrito-intro">Revisá tu selección antes de finalizar la compra.</p>
        </div>
        <div className="carrito-header__actions">
          <span className="carrito-count">{items.length} productos</span>
          {items.length > 0 && (
            <button
              className="carrito-clear"
              type="button"
              onClick={handleVaciar}
              disabled={mutating}
            >
              {mutating ? 'Actualizando...' : 'Vaciar carrito'}
            </button>
          )}
        </div>
      </header>

      {error && (
        <p role="alert" style={{ color: '#b91c1c', marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      <div className="carrito-layout">
        <section className="carrito-products" aria-label="Productos en el carrito">
          {items.length > 0 ? (
            items.map((item) => (
              <CartItem
                key={item.productoId}
                imagen={item.imagen || PLACEHOLDER_ITEM}
                nombre={item.nombreProducto}
                precio={formatearPrecio(item.precioUnitario)}
                cantidad={item.cantidad}
                subtotal={formatearPrecio(item.subtotal)}
                onCantidadChange={(cantidad) =>
                  handleActualizarCantidad(item.productoId, cantidad)
                }
                onEliminar={() => handleEliminar(item.productoId)}
              />
            ))
          ) : (
            <div className="carrito-empty">
              <h2>Tu carrito está vacío</h2>
              <p>Cuando agregues productos, los vas a encontrar acá.</p>
              <Link to="/catalogo">Volver al catálogo</Link>
            </div>
          )}
        </section>

        {items.length > 0 && (
          <CartSummary
            cantidadProductos={`${items.length} productos`}
            subtotal={formatearPrecio(total)}
            envio="Gratis"
            total={formatearPrecio(total)}
          />
        )}
      </div>
    </main>
  );
}
