import { useEffect, useState } from 'react';
import api from '../api';
import OrderList from '../components/OrderList';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data)); }, []);

  return (
    <div className="container">
      <h1>Mis pedidos</h1>
      <OrderList orders={orders} />
    </div>
  );
}
