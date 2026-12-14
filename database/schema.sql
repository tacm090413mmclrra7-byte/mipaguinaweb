CREATE DATABASE IF NOT EXISTS ropa
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_spanish_ci;

USE ropa;

CREATE TABLE IF NOT EXISTS fabricante (
  id_fabricante INT NOT NULL AUTO_INCREMENT,
  nombre_fabricante VARCHAR(100) NULL,
  telefono VARCHAR(20) NULL,
  direccion VARCHAR(255) NULL,
  PRIMARY KEY (id_fabricante)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

CREATE TABLE IF NOT EXISTS producto (
  id_producto INT NOT NULL AUTO_INCREMENT,
  nombre_producto VARCHAR(100) NULL,
  color VARCHAR(30) NULL,
  talla VARCHAR(20) NULL,
  precio DECIMAL(10, 2) NULL,
  imagen_archivo LONGTEXT NULL,
  id_fabricante INT NULL,
  genero VARCHAR(10) NOT NULL DEFAULT 'mujeres',
  categoria VARCHAR(30) NOT NULL DEFAULT '',
  PRIMARY KEY (id_producto),
  INDEX idx_producto_fabricante (id_fabricante),
  CONSTRAINT fk_producto_fabricante
    FOREIGN KEY (id_fabricante) REFERENCES fabricante (id_fabricante)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;
