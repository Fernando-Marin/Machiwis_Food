import { Link, useNavigate } from 'react-router-dom';
import { FaUtensils, FaShoppingCart, FaHistory, FaSignOutAlt, FaCog } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const isEmpleado = user?.accountType === 'empleado' || user?.role === 'admin';

  return (
    <nav className="navbar">
      <Link to={user ? '/dashboard' : '/'} className="logo">🍔 Machiwis Food</Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/menu" title="Menú"><FaUtensils /></Link>
            <Link to="/cart" title="Carrito" className="cart-icon">
              <FaShoppingCart />
              {count > 0 && <span className="badge">{count}</span>}
            </Link>
            <Link to="/orders" title="Mis pedidos"><FaHistory /></Link>
            {isEmpleado && <Link to="/admin" title="Administración"><FaCog /></Link>}
            <button onClick={() => { logout(); navigate('/'); }} title="Salir"><FaSignOutAlt /></button>
          </>
        ) : (
          <>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/register" className="btn">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  );
}
