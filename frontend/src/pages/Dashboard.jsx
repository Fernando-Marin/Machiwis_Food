import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaUtensils, FaShoppingCart } from 'react-icons/fa';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import OrderList from '../components/OrderList';

export default function Dashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => { api.get('/orders?limit=3').then((r) => setOrders(r.data)); }, []);

  return (
    <div className="container">
      <h1>¡Hola, {user.name}!</h1>
      <div className="quick-links">
        <Link to="/menu" className="big-icon"><FaUtensils size={48} /><span>Ver menú</span></Link>
        <Link to="/cart" className="big-icon"><FaShoppingCart size={48} /><span>Mi carrito</span></Link>
      </div>
      <h2>Tus últimos pedidos</h2>
      <OrderList orders={orders} />
      <Link to="/orders">Ver todos mis pedidos →</Link>
    </div>
  );
}
