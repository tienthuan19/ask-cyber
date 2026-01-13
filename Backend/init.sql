CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price FLOAT NOT NULL
);

INSERT INTO users (username, password) VALUES
('admin', 'admin123'),
('user1', 'password123'),
('john_doe', 'john2024'),
('alice', 'alice@secure');

INSERT INTO products (name, price) VALUES
('iPhone 15 Pro', 999),
('Gaming Laptop RTX 4090', 2499),
('Mechanical Keyboard RGB', 149),
('Wireless Mouse Pro', 79),
('4K Monitor 32"', 599),
('USB-C Hub 10-in-1', 49),
('Wireless Earbuds Pro', 199),
('Smart Watch Ultra', 399),
('External SSD 2TB', 179),
('Webcam 4K', 129);