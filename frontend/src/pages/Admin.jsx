import { useEffect, useState } from 'react';
import api, { imgUrl } from '../api';

const STATUSES = ['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'];
const CATEGORIES = ['hamburguesas', 'hotdogs', 'papas', 'ensaladas', 'pollo', 'postres', 'bebidas'];
const EMPTY = { name: '', description: '', price: '', category: 'hamburguesas', available: true };

export default function Admin() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const loadOrders = () => api.get('/admin/orders').then((r) => setOrders(r.data));
  const loadProducts = () => api.get('/admin/products').then((r) => setProducts(r.data));

  useEffect(() => { loadOrders(); loadProducts(); }, []);

  const changeStatus = async (id, status) => {
    await api.patch(`/admin/orders/${id}/status`, { status });
    loadOrders();
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      category: p.category,
      available: Boolean(p.available), // MySQL devuelve 0/1
    });
    setFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => { setForm(EMPTY); setEditingId(null); setFile(null); };

  const saveProduct = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (file) data.append('image', file);
    try {
      if (editingId) await api.put(`/admin/products/${editingId}`, data);
      else await api.post('/admin/products', data);
      setMsg('Producto guardado ✔');
      reset();
      loadProducts();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error al guardar');
    }
  };

  return (
    <div className="container">
      <h1>Panel de administración</h1>
      <div className="tabs">
        <button className={tab === 'orders' ? 'btn' : 'btn-outline'} onClick={() => setTab('orders')}>Pedidos</button>
        <button className={tab === 'products' ? 'btn' : 'btn-outline'} onClick={() => setTab('products')}>Productos</button>
      </div>

      {tab === 'orders' && orders.map((o) => (
        <div className="order" key={o.id}>
          <div className="order-head">
            <strong>#{o.id} — {o.customer}</strong>
            <span>{new Date(o.created_at).toLocaleString('es-MX')}</span>
            <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <ul>{o.items.map((it, i) => <li key={i}>{it.quantity} × {it.name}</li>)}</ul>
          <strong>Total: ${Number(o.total).toFixed(2)}</strong>
        </div>
      ))}

      {tab === 'products' && (
        <>
          <form className="admin-form" onSubmit={saveProduct}>
            <h2>{editingId ? 'Editar producto' : 'Nuevo producto'}</h2>
            {msg && <p>{msg}</p>}
            <input name="name" placeholder="Nombre" value={form.name} onChange={onChange} required />
            <input name="description" placeholder="Descripción" value={form.description} onChange={onChange} />
            <input name="price" type="number" step="0.01" min="0" placeholder="Precio" value={form.price} onChange={onChange} required />
            <select name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} />
            {editingId && (
              <label><input type="checkbox" name="available" checked={form.available} onChange={onChange} /> Disponible</label>
            )}
            <div>
              <button className="btn">{editingId ? 'Actualizar' : 'Crear'}</button>
              {editingId && <button type="button" className="btn-outline" onClick={reset}>Cancelar</button>}
            </div>
          </form>

          {products.map((p) => (
            <div className="cart-row" key={p.id}>
              <span>
                {p.image_url && <img src={imgUrl(p.image_url)} alt="" className="thumb" />}
                {p.name} {!p.available && <em>(oculto)</em>}
              </span>
              <span>${Number(p.price).toFixed(2)}</span>
              <button className="btn-outline" onClick={() => startEdit(p)}>Editar</button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
