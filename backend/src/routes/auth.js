import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const router = Router();

const makeToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

function splitFullName(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    nombre: parts[0] || '',
    primer_apellido: parts[1] || 'SinApellido',
    segundo_apellido: parts.slice(2).join(' ') || 'N/A',
  };
}

router.post('/register', async (req, res) => {
  const {
    accountType = 'cliente',
    nombre: rawNombre,
    primer_apellido: rawPrimerApellido,
    segundo_apellido: rawSegundoApellido,
    name,
    edad,
    fecha_nacimiento,
    puesto,
    email,
    password,
  } = req.body;

  const fallback = splitFullName(name);
  const nombre = (rawNombre || fallback.nombre || '').trim();
  const primer_apellido = (rawPrimerApellido || fallback.primer_apellido || '').trim();
  const segundo_apellido = (rawSegundoApellido || fallback.segundo_apellido || '').trim();
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!nombre || !primer_apellido || !segundo_apellido || !normalizedEmail || !password || password.length < 6) {
    return res.status(400).json({
      error: 'Completa nombre, apellidos, correo y contraseña (mínimo 6 caracteres)',
    });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    if (accountType === 'empleado') {
      const parsedEdad = Number(edad);
      if (!Number.isInteger(parsedEdad) || parsedEdad < 14 || !fecha_nacimiento || !puesto?.trim()) {
        return res.status(400).json({
          error: 'Para empleado debes indicar edad válida, fecha de nacimiento (YYYY-MM-DD) y puesto',
        });
      }

      const [result] = await pool.query(
        `INSERT INTO empleados
          (nombre, primer_apellido, segundo_apellido, edad, fecha_nacimiento, puesto, email, password_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [nombre, primer_apellido, segundo_apellido, parsedEdad, fecha_nacimiento, puesto.trim(), normalizedEmail, hash]
      );

      const user = {
        id: result.insertId,
        nombre,
        primer_apellido,
        segundo_apellido,
        name: `${nombre} ${primer_apellido}`,
        edad: parsedEdad,
        fecha_nacimiento,
        puesto: puesto.trim(),
        email: normalizedEmail,
        accountType: 'empleado',
        role: 'admin',
      };

      return res.status(201).json({ token: makeToken(user), user });
    }

    const [result] = await pool.query(
      `INSERT INTO clientes
        (nombre, primer_apellido, segundo_apellido, email, password_hash)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, primer_apellido, segundo_apellido, normalizedEmail, hash]
    );

    const user = {
      id: result.insertId,
      nombre,
      primer_apellido,
      segundo_apellido,
      name: `${nombre} ${primer_apellido}`,
      email: normalizedEmail,
      accountType: 'cliente',
      role: 'cliente',
    };

    return res.status(201).json({ token: makeToken(user), user });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ese correo ya está registrado' });
    }
    console.error('Error en /register:', err);
    return res.status(500).json({ error: err.sqlMessage || 'Error del servidor' });
  }
});

router.post('/login', async (req, res) => {
  const { accountType = 'cliente', email, password } = req.body;
  const normalizedEmail = (email || '').trim().toLowerCase();

  try {
    if (accountType === 'empleado') {
      const [rows] = await pool.query('SELECT * FROM empleados WHERE email = ?', [normalizedEmail]);
      const emp = rows[0];
      if (!emp || !(await bcrypt.compare(password || '', emp.password_hash))) {
        return res.status(401).json({ error: 'Correo o contraseña de empleado incorrectos' });
      }

      const user = {
        id: emp.id,
        nombre: emp.nombre,
        primer_apellido: emp.primer_apellido,
        segundo_apellido: emp.segundo_apellido,
        name: `${emp.nombre} ${emp.primer_apellido}`,
        edad: emp.edad,
        fecha_nacimiento: emp.fecha_nacimiento,
        puesto: emp.puesto,
        email: emp.email,
        accountType: 'empleado',
        role: 'admin',
      };

      return res.json({ token: makeToken(user), user });
    }

    const [rows] = await pool.query('SELECT * FROM clientes WHERE email = ?', [normalizedEmail]);
    const cli = rows[0];
    if (!cli || !(await bcrypt.compare(password || '', cli.password_hash))) {
      return res.status(401).json({ error: 'Correo o contraseña de cliente incorrectos' });
    }

    const user = {
      id: cli.id,
      nombre: cli.nombre,
      primer_apellido: cli.primer_apellido,
      segundo_apellido: cli.segundo_apellido,
      name: `${cli.nombre} ${cli.primer_apellido}`,
      email: cli.email,
      accountType: 'cliente',
      role: 'cliente',
    };

    return res.json({ token: makeToken(user), user });
  } catch (err) {
    console.error('Error en /login:', err);
    return res.status(500).json({ error: err.sqlMessage || 'Error del servidor' });
  }
});

export default router;
