const pool = require("./pool");

const getEquipos = async () => {
  const consulta = "SELECT id, name FROM equipos ORDER BY id;";
  const { rows } = await pool.query(consulta, []);
  return rows;
};

const getJugadoresByEquipo = async (teamID) => {
  const consulta = `
    SELECT j.name, p.name AS posicion
    FROM jugadores j
    INNER JOIN posiciones p ON j.position = p.id
    INNER JOIN equipos e ON j.id_equipos = e.id
    WHERE e.id = $1
    ORDER BY j.id;
  `;
  const { rows } = await pool.query(consulta, [teamID]);
  return rows;
};

const crearEquipo = async ({ name }) => {
  const consulta = "INSERT INTO equipos (name) VALUES ($1) RETURNING id, name;";
  const { rows } = await pool.query(consulta, [name]);
  return rows[0];
};

const crearJugador = async ({ teamID, name, position }) => {
  const consulta = `
    INSERT INTO jugadores (id_equipos, position, name)
    VALUES ($1, $2, $3)
    RETURNING id, id_equipos, position, name;
  `;
  const { rows } = await pool.query(consulta, [teamID, position, name]);
  return rows[0];
};

module.exports = {
  getEquipos,
  getJugadoresByEquipo,
  crearEquipo,
  crearJugador
};
