-- Ejecuta este archivo dentro de la base de datos futscript:
-- psql -U postgres -d futscript -f sql/script.sql

DROP TABLE IF EXISTS jugadores;
DROP TABLE IF EXISTS posiciones;
DROP TABLE IF EXISTS equipos;

CREATE TABLE equipos (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE posiciones (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE jugadores (
  id SERIAL PRIMARY KEY,
  id_equipos INTEGER NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
  position INTEGER NOT NULL REFERENCES posiciones(id),
  name VARCHAR(100) NOT NULL
);

INSERT INTO equipos (name) VALUES
  ('Real Madrid'),
  ('Barcelona'),
  ('Manchester City');

INSERT INTO posiciones (name) VALUES
  ('arquero'),
  ('defensa'),
  ('centrocampista'),
  ('delantero');

INSERT INTO jugadores (id_equipos, position, name) VALUES
  (1, 4, 'Karim Benzema'),
  (1, 3, 'Luka Modric'),
  (2, 4, 'Robert Lewandowski'),
  (3, 3, 'Kevin De Bruyne');
