import { imgUrl } from '../api';

export default function ProductCard({ product, onAdd }) {
  return (
    <div className="card">
      {product.image_url && <img src={imgUrl(product.image_url)} alt={product.name} className="card-img" />}
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div className="card-footer">
        <strong>${Number(product.price).toFixed(2)}</strong>
        {onAdd && <button className="btn" onClick={() => onAdd(product)}>Agregar</button>}
      </div>
    </div>
  );
}
