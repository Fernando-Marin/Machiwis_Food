import { useEffect, useState } from 'react';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

const LABELS = {
  hamburguesas: 'Hamburguesas', hotdogs: 'Hotdogs', papas: 'Papas fritas',
  ensaladas: 'Ensaladas', pollo: 'Pollo frito', postres: 'Postres', bebidas: 'Bebidas',
};

export default function Menu({ canOrder = false }) {
  const [products, setProducts] = useState([]);
  const { add } = useCart();

  useEffect(() => { api.get('/products').then((r) => setProducts(r.data)); }, []);

  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <div className="container">
      <h1>Nuestro menú</h1>
      {categories.map((cat) => (
        <section key={cat}>
          <h2>{LABELS[cat] || cat}</h2>
          <div className="grid">
            {products.filter((p) => p.category === cat).map((p) => (
              <ProductCard key={p.id} product={p} onAdd={canOrder ? add : null} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
