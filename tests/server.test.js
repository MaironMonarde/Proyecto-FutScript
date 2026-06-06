const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../src/db/pool", () => ({
  query: jest.fn()
}));

const app = require("../src/app");
const pool = require("../src/db/pool");
const { secretKey } = require("../src/utils");

describe("FutScript API", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("GET /equipos responde con un array y status code 200", async () => {
    const equipos = [
      { id: 7, name: "Real Madrid" },
      { id: 8, name: "Barcelona" }
    ];
    pool.query.mockResolvedValueOnce({ rows: equipos });

    const response = await request(app).get("/equipos");

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toEqual(equipos);
  });

  test("POST /login con credenciales correctas responde con un objeto", async () => {
    const response = await request(app)
      .post("/login")
      .send({ username: "admin", password: "1234" });

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ token: expect.any(String) });
    expect(jwt.verify(response.body.token, secretKey)).toMatchObject({
      username: "admin"
    });
  });

  test("POST /login con credenciales incorrectas responde status code 400", async () => {
    const response = await request(app)
      .post("/login")
      .send({ username: "admin", password: "incorrecta" });

    expect(response.statusCode).toBe(400);
  });

  test("POST /equipos/:teamID/jugadores con token valido responde status code 201", async () => {
    const token = jwt.sign({ username: "admin" }, secretKey);
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, id_equipos: 7, position: 4, name: "Karim Benzema" }]
    });

    const response = await request(app)
      .post("/equipos/7/jugadores")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Karim Benzema", position: 4 });

    expect(response.statusCode).toBe(201);
    expect(response.body).toMatchObject({
      id: 1,
      id_equipos: 7,
      position: 4,
      name: "Karim Benzema"
    });
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO jugadores"),
      [7, 4, "Karim Benzema"]
    );
  });
});
