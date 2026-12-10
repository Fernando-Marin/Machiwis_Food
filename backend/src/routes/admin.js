import { Router } from 'express';
import pool from '../db.js';
import auth from '../middleware/auth.js';
import admin from '../middleware/admin.js';
import upload from '../middleware/upload.js';

const router = Router();
router.use(auth, admin);

const STATUSES = ['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'];

router.get('/orders', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at,
              CONCAT(c.nombre, ' ', c.primer_apellido) AS customer,
              JSON_ARRAYAGG(JSON_OBJECT('name', p.name, 'quantity', oi.quantity)) AS items
       FROM orders o
       JOIN clientes c ON c.id = o.cliente_id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       GROUP BY o.id, c.nombre, c.primer_apellido
       ORDER BY o.created_at DESC
       LIMIT 100`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Estado inválido' });
  try {
    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY category, name');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.post('/products', upload.single('image'), async (req, res) => {
  const { name, description, price, category } = req.body;
  if (!name || !category || isNaN(Number(price)) || Number(price) < 0)
    return res.status(400).json({ error: 'Datos inválidos' });
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  try {
    const [result] = await pool.query(
      'INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description || '', price, category, imageUrl]
    );
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.put('/products/:id', upload.single('image'), async (req, res) => {
  const { name, description, price, category, available } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  try {
    const [result] = await pool.query(
      `UPDATE products SET name = ?, description = ?, price = ?, category = ?,
              available = ?, image_url = COALESCE(?, image_url)
       WHERE id = ?`,
      [name, description || '', price, category, available !== 'false', imageUrl, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Producto no encontrado' });
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

export default router;
