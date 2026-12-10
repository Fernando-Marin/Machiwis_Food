export default function admin(req, res, next) {
  if (req.user?.accountType !== 'empleado' && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso solo para empleados' });
  }
  next();
}
