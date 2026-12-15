import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/menu" element={<ProtectedRoute><Menu canOrder /></ProtectedRoute>} />
                <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
              </Routes>
            </main>
            <footer style={{
              marginTop: '2rem',
              padding: '1.25rem',
              textAlign: 'center',
              backgroundColor: '#1f2937',
              color: '#f9fafb',
              fontSize: '0.9rem',
              borderTop: '2px solid #f59e0b'
            }}>
              <p style={{ margin: 0, fontWeight: 'bold' }}>
                Nuestras Redes
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', margin: '0.65rem 0' }}>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                  <img src="/icons/facebook-svgrepo-com.svg" alt="Facebook" style={{ width: '24px', height: '24px' }} />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                  <img src="/icons/instagram-1-svgrepo-com.svg" alt="Instagram" style={{ width: '24px', height: '24px' }} />
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
                  <img src="/icons/tiktok-svgrepo-com.svg" alt="TikTok" style={{ width: '24px', height: '24px' }} />
                </a>
                <a href="https://google.com" target="_blank" rel="noreferrer" aria-label="Google">
                  <img src="/icons/google-logo-svgrepo-com.svg" alt="Google" style={{ width: '24px', height: '24px' }} />
                </a>
                <a href="https://github.com/login" target="_blank" rel="noreferrer" aria-label="Github">
                  <img src="/icons/google-logo-svgrepo-com.svg" alt="Google" style={{ width: '24px', height: '24px' }} />
                </a>
              </div>
              <p style={{ margin: 0, fontWeight: 'bold' }}>
                Machiwis Food
              </p>
              <p style={{ margin: '0.25rem 0 0', color: '#d1d5db', fontSize: '0.8rem' }}>
                Todos los derechos reservados 2026, Instituto Tecnológico Superior de Jerez
              </p>
            </footer>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}