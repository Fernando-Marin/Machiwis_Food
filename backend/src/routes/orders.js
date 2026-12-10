import { Router } from 'express';
import pool from '../db.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

router.get('/', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 100, 100);
  try {
    const [rows] = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at,
              JSON_ARRAYAGG(JSON_OBJECT(
                'name', p.name, 'quantity', oi.quantity, 'unit_price', oi.unit_price
              )) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE o.cliente_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ?`,
      [req.user.id, limit]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.post('/', async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ error: 'El carrito está vacío' });

  const conn = await pool.getConnection();
  try {
    const ids = items.map((i) => i.product_id);
    const [products] = await conn.query(
      'SELECT id, price FROM products WHERE id IN (?) AND available = TRUE',
      [ids]
    );
    const priceById = Object.fromEntries(products.map((p) => [p.id, Number(p.price)]));

    let total = 0;
    for (const it of items) {
      if (!priceById[it.product_id] || !Number.isInteger(it.quantity) || it.quantity < 1)
        return res.status(400).json({ error: 'Producto o cantidad inválida' });
      total += priceById[it.product_id] * it.quantity;
    }

    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO orders (cliente_id, total) VALUES (?, ?)',
      [req.user.id, total]
    );
    const orderId = result.insertId;

    const values = items.map((it) => [orderId, it.product_id, it.quantity, priceById[it.product_id]]);
    await conn.query(
      'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ?',
      [values]
    );

    await conn.commit();
    res.status(201).json({ id: orderId, total });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'No se pudo crear el pedido' });
  } finally {
    conn.release();
  }
});

export default router;
