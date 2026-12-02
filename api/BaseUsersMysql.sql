-- =========================================================================
-- TutorIA ITSL
-- MySQL / MariaDB
-- Capa de USUARIOS
-- =========================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

CREATE DATABASE IF NOT EXISTS tutoria
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tutoria;

-- -------------------------------------------------------------------------
-- users
-- Usuarios registrados en el chatbot
-- La información académica se valida contra la API del ITSL
-- -------------------------------------------------------------------------

CREATE TABLE users (
    id              INT NOT NULL AUTO_INCREMENT,

    username        VARCHAR(150) NOT NULL,
    email           VARCHAR(200) NOT NULL,

    password_hash   VARCHAR(255) NOT NULL,

    numero_control  VARCHAR(30) NOT NULL,

    is_active       TINYINT(1) NOT NULL DEFAULT 1,

    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    last_login_at   DATETIME DEFAULT NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_numero_control (numero_control)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
  
  
  INSERT INTO users (
    username,
    email,
    password_hash,
    numero_control,
    is_active
)
VALUES (
    'Cristopher',
    'cristopher@itslerdo.edu.mx',
    '$2b$12$HASH_AQUI',
    '21130001',
    1
);

select*from users;