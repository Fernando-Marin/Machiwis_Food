import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_CHARS_RE = /^[A-Za-z0-9.@]+$/;
const ALPHANUMERIC_RE = /^[A-Za-z0-9]+$/;

function sanitizeLoginField(name, value) {
  if (name === 'email') return value.replace(/[^A-Za-z0-9.@]/g, '');
  if (name === 'password') return value.replace(/[^A-Za-z0-9]/g, '');
  return value;
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState('cliente');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: sanitizeLoginField(name, value) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_CHARS_RE.test(form.email) || !form.email.includes('@') || !form.email.includes('.')) {
      setError('El correo solo admite letras, números, "." y "@".');
      return;
    }
    if (!ALPHANUMERIC_RE.test(form.password)) {
      setError('La contraseña solo admite letras y números.');
      return;
    }
    setError('');
    try {
      await login({ accountType, ...form });
      navigate(accountType === 'empleado' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    }
  };

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <h2>Iniciar sesión — Machiwis Food</h2>
      {error && <p className="error">{error}</p>}

      <label>Tipo de cuenta</label>
      <select value={accountType} onChange={(e) => { setAccountType(e.target.value); setError(''); }}>
        <option value="cliente">Cliente</option>
        <option value="empleado">Empleado</option>
      </select>

      <input
        name="email"
        type="text"
        inputMode="email"
        placeholder="Correo (letras, números, . y @)"
        value={form.email}
        onChange={onChange}
        pattern="[A-Za-z0-9.@]+"
        title="Solo se admiten letras, números, puntos (.) y arroba (@)"
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Contraseña (solo letras y números)"
        value={form.password}
        onChange={onChange}
        pattern="[A-Za-z0-9]+"
        title="Solo se admiten letras y números"
        required
      />

      <button className="btn">Entrar como {accountType}</button>
      <p>¿No tienes cuenta? <Link to="/register">Regístrate</Link></p>
    </form>
  );
}
