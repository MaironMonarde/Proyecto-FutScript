const express = require("express");
const jwt = require("jsonwebtoken");

const {
  crearEquipo,
  crearJugador,
  getEquipos,
  getJugadoresByEquipo
} = require("./db/consultas");
const { validarToken } = require("./middlewares/validarToken");
const { secretKey } = require("./utils");

const app = express();
const admin = { username: "admin", password: "1234" };

app.use(express.json());

const parsePositiveInteger = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

const handleDatabaseError = (res, error) => {
  console.error("Error de base de datos:", error.message);

  if (error.code === "23503") {
    return res.status(404).json({ error: "Equipo o posicion no existe" });
  }

  return res.status(500).json({ error: "Error interno del servidor" });
};

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username !== admin.username || password !== admin.password) {
    return res.status(400).json({ error: "Credenciales incorrectas" });
  }

  const token = jwt.sign({ username }, secretKey, { expiresIn: "1h" });
  return res.status(200).json({ token });
});

app.get("/equipos", async (req, res) => {
  try {
    const equipos = await getEquipos();
    return res.status(200).json(equipos);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.post("/equipos", validarToken, async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

  if (!name) {
    return res.status(400).json({ error: "El nombre del equipo es obligatorio" });
  }

  try {
    const equipo = await crearEquipo({ name });
    return res.status(201).json(equipo);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.get("/equipos/:teamID/jugadores", async (req, res) => {
  const teamID = parsePositiveInteger(req.params.teamID);

  if (!teamID) {
    return res.status(400).json({ error: "El id del equipo no es valido" });
  }

  try {
    const jugadores = await getJugadoresByEquipo(teamID);
    return res.status(200).json(jugadores);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.post("/equipos/:teamID/jugadores", validarToken, async (req, res) => {
  const teamID = parsePositiveInteger(req.params.teamID);
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const position = parsePositiveInteger(req.body.position ?? req.body.posicion);

  if (!teamID) {
    return res.status(400).json({ error: "El id del equipo no es valido" });
  }

  if (!name || !position) {
    return res.status(400).json({
      error: "El nombre del jugador y la posicion son obligatorios"
    });
  }

  try {
    const jugador = await crearJugador({ teamID, name, position });
    return res.status(201).json(jugador);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.use((req, res) => {
  return res.status(404).json({ error: "Ruta no encontrada" });
});

module.exports = app;
