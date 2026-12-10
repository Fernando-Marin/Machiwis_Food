import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';

if (!process.env.JWT_SECRET) {
  throw new Error('Falta la variable de entorno obligatoria: JWT_SECRET');
}

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // permite cargar las imágenes desde el frontend
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Máximo 20 intentos de login/registro cada 15 min por IP
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Manejo de errores (incluye los de multer)
app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message || 'Error en la solicitud' });
});

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`API escuchando en el puerto ${PORT}`));
