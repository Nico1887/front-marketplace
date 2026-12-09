import { Link, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useOrden } from '../hooks/useOrdenes';
import { selectUltimaOrdenConfirmada } from '../../../store/slices/ordenesSlice';
import OrdenResumen from '../components/OrdenResumen';
import DetalleOrdenTabla from '../components/DetalleOrdenTabla';
import EstadoCarga from '../components/EstadoCarga';
import '../ordenes.css';

/**
 * Compra confirmada. Rutas: /ordenes/confirmada y /ordenes/:id/confirmada
 * Lee la orden confirmada desde el store de Redux (`ordenesSlice`), el state de navegación
 * o consultando GET /api/ordenes/{ordenId}/usuarios/{usuarioId}.
 */
function OrdenConfirmadaPage() {
  const { id } = useParams();
  const ordenRecibida = useLocation().state?.orden;
  const ultimaConfirmada = useSelector(selectUltimaOrdenConfirmada);
  const busqueda = useOrden(ordenRecibida || ultimaConfirmada ? null : id);
  const orden = ordenRecibida ?? ultimaConfirmada ?? busqueda.orden;

  if (!orden && busqueda.cargando) {
    return <EstadoCarga tipo="cargando">Cargando orden...</EstadoCarga>;
  }
  if (!orden && busqueda.error) {
    return <EstadoCarga tipo="error">{busqueda.error}</EstadoCarga>;
  }
  if (!orden) {
    return (
      <EstadoCarga tipo="vacio">
        <p>No encontramos la orden {id || 'confirmada'}.</p>
        <Link to="/ordenes">Ver mis órdenes</Link>
      </EstadoCarga>
    );
  }

  return (
    <section className="ordenes-pagina">
      <header className="orden-confirmada__cabecera">
        <span className="orden-confirmada__icono" aria-hidden="true">✓</span>
        <div>
          <h1>¡Compra confirmada!</h1>
          <p>Gracias por tu compra. Te dejamos el resumen de tu orden.</p>
        </div>
      </header>

      <OrdenResumen orden={orden} />

      <h2 className="ordenes-pagina__subtitulo">Detalle de la compra</h2>
      <DetalleOrdenTabla detalles={orden.detalles} total={orden.total} />

      <div className="ordenes-acciones">
        <Link className="ordenes-boton" to="/ordenes">Ver mis órdenes</Link>
        <Link className="ordenes-boton ordenes-boton--secundario" to="/catalogo">Seguir comprando</Link>
      </div>
    </section>
  );
}

export default OrdenConfirmadaPage;
