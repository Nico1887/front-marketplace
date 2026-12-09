import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  logout,
  selectIsAuthenticated,
  selectUsuario,
} from '../store/slices/authSlice';
import { selectCarritoCantidadTotal } from '../store/slices/carritoSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const usuario = useSelector(selectUsuario);
  const cantidadCarrito = useSelector(selectCarritoCantidadTotal);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <nav className="marketplace-nav">
      <Link className="marketplace-nav__brand" to="/">Marketplace UADE</Link>
      <Link className="marketplace-nav__link" to="/catalogo">Catálogo</Link>
      <Link className="marketplace-nav__link" to="/carrito">
        Carrito{cantidadCarrito > 0 ? ` (${cantidadCarrito})` : ''}
      </Link>
      <Link className="marketplace-nav__link" to="/vendedor">Mis Productos</Link>
      {isAuthenticated && (
        <Link className="marketplace-nav__link" to="/ordenes">Mis Órdenes</Link>
      )}
      <div className="marketplace-nav__auth">
        {isAuthenticated && usuario ? (
          <>
            <Link className="marketplace-nav__link" to="/perfil">
              {usuario.nombre || usuario.username}
            </Link>
            <button
              type="button"
              className="marketplace-nav__register"
              onClick={handleLogout}
            >
              Salir
            </button>
          </>
        ) : (
          <>
            <Link className="marketplace-nav__link" to="/login">Ingresar</Link>
            <Link className="marketplace-nav__register" to="/registro">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  );
}
