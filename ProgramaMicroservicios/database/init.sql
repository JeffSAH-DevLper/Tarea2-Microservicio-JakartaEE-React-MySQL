-- Script idempotente: la base de datos y el esquema son propiedad exclusiva del microservicio de catálogo.
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS db_catalogo_ms
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'catalogo'@'%' IDENTIFIED BY 'catalogo';
GRANT ALL PRIVILEGES ON db_catalogo_ms.* TO 'catalogo'@'%';

USE db_catalogo_ms;

CREATE TABLE IF NOT EXISTS productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL
);

INSERT INTO productos (nombre, precio, stock) VALUES
    ('Laptop Core i7', 950.00, 10),
    ('Teclado Mecánico', 65.50, 25);
