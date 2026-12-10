import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LETTERS_ONLY_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]*$/;
const DIGITS_ONLY_RE = /^[0-9]*$/;
const DATE_DIGITS_DASH_RE = /^[0-9-]*$/;
const EMAIL_CHARS_RE = /^[A-Za-z0-9.@]*$/;
const ALPHANUMERIC_RE = /^[A-Za-z0-9]*$/;

function sanitizeByType(name, value) {
  switch (name) {
    case 'nombre':
    case 'primer_apellido':
    case 'segundo_apellido':
    case 'puesto':
      return value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, '');
    case 'edad':
      return value.replace(/[^0-9]/g, '');
    case 'fecha_nacimiento':
      return value.replace(/[^0-9-]/g, '');
    case 'email':
      return value.replace(/[^A-Za-z0-9.@]/g, '');
    case 'password':
      return value.replace(/[^A-Za-z0-9]/g, '');
    default:
      return value;
  }
}

function validateFields(accountType, form) {
  if (!LETTERS_ONLY_RE.test(form.nombre) || !form.nombre.trim()) {
    return 'El nombre solo puede contener letras.';
  }
  if (!LETTERS_ONLY_RE.test(form.primer_apellido) || !form.primer_apellido.trim()) {
    return 'El primer apellido solo puede contener letras.';
  }
  if (!LETTERS_ONLY_RE.test(form.segundo_apellido) || !form.segundo_apellido.trim()) {
    return 'El segundo apellido solo puede contener letras.';
  }

  if (accountType === 'empleado') {
    if (!DIGITS_ONLY_RE.test(String(form.edad)) || !String(form.edad).trim()) {
      return 'La edad solo puede contener números.';
    }
    const edadNum = Number(form.edad);
    if (!Number.isInteger(edadNum) || edadNum < 14 || edadNum > 99) {
      return 'Ingresa una edad válida entre 14 y 99.';
    }
    if (!DATE_DIGITS_DASH_RE.test(form.fecha_nacimiento) || !form.fecha_nacimiento.trim()) {
      return 'La fecha de nacimiento solo admite números en formato YYYY-MM-DD.';
    }
    if (!LETTERS_ONLY_RE.test(form.puesto) || !form.puesto.trim()) {
      return 'El puesto solo puede contener letras.';
    }
  }

  if (!EMAIL_CHARS_RE.test(form.email) || !form.email.includes('@') || !form.email.includes('.')) {
    return 'El correo solo admite letras, números, "." y "@".';
  }
  if (!ALPHANUMERIC_RE.test(form.password) || form.password.length < 6) {
    return 'La contraseña solo admite letras y números (mínimo 6 caracteres).';
  }

  return '';
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState('cliente');
  const [form, setForm] = useState({
    nombre: '',
    primer_apellido: '',
    segundo_apellido: '',
    edad: '',
    fecha_nacimiento: '',
    puesto: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const onChange = (e) => {
    const { name, value } = e.target;
    const cleaned = sanitizeByType(name, value);
    setForm((prev) => ({ ...prev, [name]: cleaned }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateFields(accountType, form);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    try {
      await register({
        accountType,
        ...form,
        edad: accountType === 'empleado' ? Number(form.edad) : undefined,
      });
      navigate(accountType === 'empleado' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    }
  };

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <h2>Crear cuenta — Machiwis Food</h2>
      {error && <p className="error">{error}</p>}

      <label>Tipo de cuenta</label>
      <select value={accountType} onChange={(e) => { setAccountType(e.target.value); setError(''); }}>
        <option value="cliente">Cliente</option>
        <option value="empleado">Empleado</option>
      </select>

      <input
        name="nombre"
        placeholder="Nombre"
        value={form.nombre}
        onChange={onChange}
        pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+"
        title="Solo se admiten letras"
        required
      />
      <input
        name="primer_apellido"
        placeholder="Primer apellido"
        value={form.primer_apellido}
        onChange={onChange}
        pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+"
        title="Solo se admiten letras"
        required
      />
      <input
        name="segundo_apellido"
        placeholder="Segundo apellido"
        value={form.segundo_apellido}
        onChange={onChange}
        pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+"
        title="Solo se admiten letras"
        required
      />

      {accountType === 'empleado' && (
        <>
          <input
            name="edad"
            type="text"
            inputMode="numeric"
            placeholder="Edad"
            value={form.edad}
            onChange={onChange}
            pattern="[0-9]+"
            title="Solo se admiten números"
            required
          />
          <label>Fecha de nacimiento (YYYY-MM-DD)</label>
          <input
            name="fecha_nacimiento"
            type="date"
            value={form.fecha_nacimiento}
            onChange={onChange}
            required
          />
          <input
            name="puesto"
            placeholder="Puesto"
            value={form.puesto}
            onChange={onChange}
            pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+"
            title="Solo se admiten letras"
            required
          />
        </>
      )}

      <input
        name="email"
        type="text"
        inputMode="email"
        placeholder="Correo"
        value={form.email}
        onChange={onChange}
        pattern="[A-Za-z0-9.@]+"
        title="Solo se admiten letras, números, puntos (.) y arroba (@)"
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Contraseña"
        value={form.password}
        onChange={onChange}
        pattern="[A-Za-z0-9]{6,}"
        title="Solo se admiten letras y números (mínimo 6 caracteres)"
        required
        minLength={6}
      />

      <button className="btn">Registrarme como {accountType}</button>
      <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </form>
  );
}
