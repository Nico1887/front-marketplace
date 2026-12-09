import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProductosVendedor } from '../hooks/useProductosVendedor';
import ProductosResumen from '../components/ProductosResumen';
import ProductosTabla from '../components/ProductosTabla';
import MensajeEstado from '../components/MensajeEstado';
import Modal from '../components/Modal';
import ProductoForm from '../components/ProductoForm';
import GestionImagenes from '../components/GestionImagenes';
import { aValoresFormulario } from '../utils/contrato';
import '../productos.css';

/**
 * Dashboard de publicaciones del vendedor. Ruta: /vendedor
 * Conectado al store de Redux (`productosSlice`) y a los endpoints reales del backend.
 */
function VendedorProductosPage() {
  const {
    usuario,
    productos,
    categorias,
    cargando,
    procesando,
    error,
    feedback,
    limpiarFeedback,
    crearProducto,
    editarProducto,
    darDeBaja,
    actualizarStock,
    agregarImagen,
    quitarImagen,
  } = useProductosVendedor();

  const [creando, setCreando] = useState(false);
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [idImagenes, setIdImagenes] = useState(null);
  const productoImagenes = productos.find((p) => p.id === idImagenes);
  const [productoABajar, setProductoABajar] = useState(null);

  if (cargando) {
    return <MensajeEstado tipo="cargando">Cargando tus publicaciones...</MensajeEstado>;
  }

  if (error && productos.length === 0) {
    return <MensajeEstado tipo="error">{error}</MensajeEstado>;
  }

  const guardarNuevo = async (request) => {
    const res = await crearProducto(request);
    if (!res.error) {
      setCreando(false);
    }
  };

  const guardarEdicion = async (request) => {
    const res = await editarProducto(productoAEditar.id, request);
    if (!res.error) {
      setProductoAEditar(null);
    }
  };

  const confirmarBaja = async () => {
    const res = await darDeBaja(productoABajar.id);
    if (!res.error) {
      setProductoABajar(null);
    }
  };

  return (
    <section className="vendedor-pagina">
      <header className="vendedor-pagina__cabecera">
        <div>
          <h1>Mis publicaciones</h1>
          <p className="vendedor-pagina__bajada">
            Administrá tus productos, su stock y sus imágenes.
          </p>
        </div>
        <button
          type="button"
          className="vendedor-boton vendedor-boton--primario"
          onClick={() => setCreando(true)}
          disabled={procesando || !usuario}
        >
          + Publicar producto
        </button>
      </header>

      {!usuario && (
        <p className="vendedor-aviso" role="status">
          Para crear, editar o dar de baja productos debés{' '}
          <Link to="/login">iniciar sesión</Link>.
        </p>
      )}

      {feedback && (
        <p
          className="vendedor-aviso"
          role={feedback.tipo === 'error' ? 'alert' : 'status'}
        >
          {feedback.texto}
          <button type="button" onClick={limpiarFeedback} aria-label="Cerrar aviso">
            ×
          </button>
        </p>
      )}

      <ProductosResumen productos={productos} />

      {productos.length === 0 ? (
        <MensajeEstado tipo="vacio">Todavía no publicaste ningún producto.</MensajeEstado>
      ) : (
        <ProductosTabla
          productos={productos}
          onEditar={setProductoAEditar}
          onGestionarImagenes={(producto) => setIdImagenes(producto.id)}
          onCambiarStock={(producto, nuevoStock) => actualizarStock(producto.id, nuevoStock)}
          onDarDeBaja={setProductoABajar}
        />
      )}

      {creando && (
        <Modal titulo="Publicar producto" ancho="grande" onCerrar={() => setCreando(false)}>
          <ProductoForm
            categorias={categorias}
            textoGuardar={procesando ? 'Publicando...' : 'Publicar'}
            onGuardar={guardarNuevo}
            onCancelar={() => setCreando(false)}
          />
        </Modal>
      )}

      {productoAEditar && (
        <Modal titulo="Editar producto" ancho="grande" onCerrar={() => setProductoAEditar(null)}>
          <p className="vendedor-form__nota">
            Las imágenes se administran desde el botón “Imágenes” del listado.
          </p>
          <ProductoForm
            categorias={categorias}
            valoresIniciales={aValoresFormulario(productoAEditar, categorias)}
            conImagenes={false}
            textoGuardar={procesando ? 'Guardando...' : 'Guardar cambios'}
            onGuardar={guardarEdicion}
            onCancelar={() => setProductoAEditar(null)}
          />
        </Modal>
      )}

      {productoImagenes && (
        <GestionImagenes
          producto={productoImagenes}
          onAgregar={(url) => agregarImagen(productoImagenes.id, url)}
          onQuitar={(imagenId) => quitarImagen(productoImagenes.id, imagenId)}
          onCerrar={() => setIdImagenes(null)}
        />
      )}

      {productoABajar && (
        <Modal titulo="Dar de baja publicación" onCerrar={() => setProductoABajar(null)}>
          <p>
            ¿Querés dar de baja <strong>{productoABajar.nombre}</strong>? Deja de mostrarse en el
            catálogo, pero las órdenes que ya lo incluyen no se modifican.
          </p>
          <div className="vendedor-modal__acciones">
            <button type="button" className="vendedor-boton" onClick={() => setProductoABajar(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className="vendedor-boton vendedor-boton--peligro-lleno"
              onClick={confirmarBaja}
              disabled={procesando}
            >
              {procesando ? 'Procesando...' : 'Dar de baja'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

export default VendedorProductosPage;
