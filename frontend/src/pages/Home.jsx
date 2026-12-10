import { Link } from 'react-router-dom';
import Menu from './Menu';

export default function Home() {
  return (
    <>
      <header className="hero">
        <h1>Sabor rápido, sin esperas</h1>
        <p>Inicia sesión para hacer tu pedido</p>
        <Link to="/register" className="btn">Crear cuenta</Link>
      </header>
      <Menu canOrder={false} />
    </>
  );
}
