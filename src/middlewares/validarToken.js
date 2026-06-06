const jwt = require("jsonwebtoken");
const { secretKey } = require("../utils");

const getTokenFromHeaders = (headers) => {
  const authorization = headers.authorization || headers.token || headers["x-token"];

  if (!authorization) {
    return null;
  }

  return authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;
};

const validarToken = (req, res, next) => {
  const token = getTokenFromHeaders(req.headers);

  if (!token) {
    return res.status(401).json({ error: "Token no enviado" });
  }

  try {
    req.user = jwt.verify(token, secretKey);
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalido" });
  }
};

module.exports = { validarToken, getTokenFromHeaders };
