import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AuthForm from '../components/AuthForm';
import { useFormulario } from '../hooks/useFormulario';
import { validarRegistro } from '../utils/validaciones';
import {
  clearAuthFeedback,
  registrarUsuario,
  selectAuth,
} from '../../../store/slices/authSlice';
import '../auth.css';

const CAMPOS = [
  { name: 'username', label: 'Nombre de usuario', autoComplete: 'username' },
  { name: 'nombre', label: 'Nombre', autoComplete: 'given-name' },
  { name: 'apellido', label: 'Apellido', autoComplete: 'family-name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password' },
];

const VALORES_INICIALES = { username: '', nombre: '', apellido: '', email: '', password: '' };

/**
 * Registro de usuario. Ruta: /registro
 * Dispara el thunk `registrarUsuario` (POST /api/auth/register) vía Redux.
 */
function RegistroPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, successMessage } = useSelector(selectAuth);
  const { valores, errores, handleChange, handleBlur, handleSubmit } =
    useFormulario(VALORES_INICIALES, validarRegistro);

  useEffect(() => {
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  const onRegistrar = async (datos) => {
    const result = await dispatch(registrarUsuario(datos));
    if (!result.error) {
      navigate('/perfil');
    }
  };

  return (
    <main className="auth-pagina">
      <AuthForm
        titulo="Crear cuenta"
        descripcion="Completá tus datos para empezar a comprar y vender."
        campos={CAMPOS}
        valores={valores}
        errores={errores}
        errorGeneral={error}
        exito={successMessage}
        textoBoton="Registrarme"
        enviando={loading}
        onChange={handleChange}
        onBlur={handleBlur}
        onSubmit={handleSubmit(onRegistrar)}
        pie={<>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></>}
      />
    </main>
  );
}

export default RegistroPage;
