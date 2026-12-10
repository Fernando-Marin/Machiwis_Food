export default function OrderList({ orders }) {
  if (orders.length === 0) return <p>Aún no has hecho pedidos.</p>;

  return orders.map((o) => (
    <div className="order" key={o.id}>
      <div className="order-head">
        <strong>Pedido #{o.id}</strong>
        <span>{new Date(o.created_at).toLocaleString('es-MX')}</span>
        <span className="status">{o.status}</span>
      </div>
      <ul>
        {o.items.map((it, idx) => (
          <li key={idx}>{it.quantity} × {it.name} — ${(it.quantity * it.unit_price).toFixed(2)}</li>
        ))}
      </ul>
      <strong>Total: ${Number(o.total).toFixed(2)}</strong>
    </div>
  ));
}
