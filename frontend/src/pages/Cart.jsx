import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, setQuantity, clear, total } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const checkout = async () => {
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo realizar el pedido');
    }
  };

  if (items.length === 0) return <div className="container"><h1>Tu carrito está vacío</h1></div>;

  return (
    <div className="container">
      <h1>Mi carrito</h1>
      {items.map((i) => (
        <div className="cart-row" key={i.id}>
          <span>{i.name}</span>
          <div>
            <button onClick={() => setQuantity(i.id, i.quantity - 1)}>−</button>
            <span className="qty">{i.quantity}</span>
            <button onClick={() => setQuantity(i.id, i.quantity + 1)}>+</button>
          </div>
          <span>${(i.quantity * Number(i.price)).toFixed(2)}</span>
        </div>
      ))}
      <h2>Total: ${total.toFixed(2)}</h2>
      {error && <p className="error">{error}</p>}
      <button className="btn" onClick={checkout}>Confirmar pedido</button>
    </div>
  );
}
