CREATE USER readonly_user WITH PASSWORD 'readonly_pass';
GRANT CONNECT ON DATABASE analytics TO readonly_user;
GRANT USAGE ON SCHEMA public TO readonly_user;

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  region VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  product_name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date DATE NOT NULL,
  order_status VARCHAR(40) NOT NULL,
  shipping_days INTEGER NOT NULL
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  line_total NUMERIC(12, 2) NOT NULL
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  payment_date DATE NOT NULL,
  payment_status VARCHAR(40) NOT NULL,
  amount NUMERIC(12, 2) NOT NULL
);

INSERT INTO customers (customer_name, email, region) VALUES
('Acme Retail', 'acme@example.com', 'North America'),
('Bluebird Foods', 'bluebird@example.com', 'Europe'),
('Northwind Labs', 'northwind@example.com', 'Asia'),
('Summit Health', 'summit@example.com', 'North America'),
('Orbit Media', 'orbit@example.com', 'Europe');

INSERT INTO products (product_name, category, unit_price) VALUES
('Insight Pro', 'Software', 199.00),
('Velocity Suite', 'Software', 299.00),
('Data Bridge', 'Integration', 149.00),
('Forecast Lens', 'Analytics', 249.00);

INSERT INTO orders (customer_id, order_date, order_status, shipping_days) VALUES
(1, '2026-01-05', 'completed', 3),
(2, '2026-01-12', 'completed', 5),
(3, '2026-02-01', 'completed', 4),
(4, '2026-02-18', 'refunded', 6),
(1, '2026-03-02', 'completed', 2),
(5, '2026-03-11', 'completed', 4),
(2, '2026-03-24', 'completed', 7),
(3, '2026-04-02', 'completed', 3);

INSERT INTO order_items (order_id, product_id, quantity, line_total) VALUES
(1, 1, 3, 597.00),
(1, 3, 2, 298.00),
(2, 2, 1, 299.00),
(3, 4, 2, 498.00),
(4, 1, 1, 199.00),
(5, 2, 4, 1196.00),
(6, 3, 2, 298.00),
(7, 4, 1, 249.00),
(8, 2, 3, 897.00);

INSERT INTO payments (order_id, payment_date, payment_status, amount) VALUES
(1, '2026-01-05', 'paid', 895.00),
(2, '2026-01-12', 'paid', 299.00),
(3, '2026-02-01', 'paid', 498.00),
(4, '2026-02-18', 'refunded', 199.00),
(5, '2026-03-02', 'paid', 1196.00),
(6, '2026-03-11', 'paid', 298.00),
(7, '2026-03-24', 'paid', 249.00),
(8, '2026-04-02', 'paid', 897.00);

GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO readonly_user;
