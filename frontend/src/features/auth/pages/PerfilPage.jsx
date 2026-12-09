import { Link, useNavigate } from 'react-router-dom';
import ProfileCard from '../components/ProfileCard';
import ErrorMessage from '../components/ErrorMessage';
import { useUsuario } from '../hooks/useUsuario';
import '../auth.css';

/**
 * Perfil del usuario autenticado. Ruta: /perfil
 * Consume el estado global de Redux sincronizado con GET /usuarios/{id}.
 */
function PerfilPage() {
  const navigate = useNavigate();
  const { usuario, isAuthenticated, cargando, error, cerrarSesion } = useUsuario();

  const handleCerrarSesion = () => {
    cerrarSesion();
    navigate('/login');
  };

  if (!isAuthenticated && !cargando) {
    return (
      <main className="auth-pagina">
        <section className="auth-tarjeta">
          <header className="auth-tarjeta__encabezado">
            <h1>Iniciá sesión para ver tu perfil</h1>
            <p>Necesitás una cuenta activa para consultar tus datos, carrito y órdenes.</p>
          </header>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <Link className="auth-boton" to="/login" style={{ textAlign: 'center', textDecoration: 'none' }}>
              Ir a ingresar
            </Link>
            <Link className="auth-boton" to="/registro" style={{ textAlign: 'center', textDecoration: 'none' }}>
              Crear cuenta
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-pagina">
      {cargando && <p className="auth-estado" role="status">Cargando perfil...</p>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {usuario && (
        <div style={{ width: '100%', maxWidth: '520px', display: 'grid', gap: '1rem' }}>
          <ProfileCard usuario={usuario} />
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <Link className="auth-boton" to="/ordenes" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Ver mis órdenes
            </Link>
            <button type="button" className="auth-boton" onClick={handleCerrarSesion}>
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default PerfilPage;
