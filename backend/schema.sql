CREATE DATABASE IF NOT EXISTS machiwis_food
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE machiwis_food;

CREATE TABLE IF NOT EXISTS empleados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  primer_apellido VARCHAR(100) NOT NULL,
  segundo_apellido VARCHAR(100) NOT NULL,
  edad INT NOT NULL CHECK (edad >= 0),
  fecha_nacimiento DATE NOT NULL,
  puesto VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  primer_apellido VARCHAR(100) NOT NULL,
  segundo_apellido VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(8,2) NOT NULL CHECK (price >= 0),
  category VARCHAR(30) NOT NULL,
  image_url VARCHAR(255),
  available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, description, price, category) VALUES
('Hamburguesa clásica', 'Carne, queso, lechuga y jitomate', 89, 'hamburguesas'),
('Hamburguesa doble', 'Doble carne y tocino', 129, 'hamburguesas'),
('Hotdog jumbo', 'Salchicha, cebolla y aderezos', 55, 'hotdogs'),
('Papas fritas', 'Porción grande con sal', 45, 'papas'),
('Ensalada César', 'Lechuga, crutones y parmesano', 70, 'ensaladas'),
('Pollo frito (3 piezas)', 'Crujiente con salsa a elegir', 99, 'pollo'),
('Helado de vainilla', 'Dos bolas con topping', 40, 'postres'),
('Hotcakes', 'Tres piezas con miel y mantequilla', 60, 'postres'),
('Rebanada de pastel', 'Chocolate o tres leches', 50, 'postres');
