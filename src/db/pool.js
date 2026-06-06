require("dotenv").config({ override: true });

const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "postgres",
  database: process.env.PGDATABASE || "futscript",
  port: Number(process.env.PGPORT) || 5432,
  allowExitOnIdle: true
});

module.exports = pool;
