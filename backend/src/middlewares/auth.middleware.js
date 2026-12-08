import { verifyToken } from "../utils/jwt.js";
import { HttpError } from "../utils/http-error.js";

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new HttpError(401, "Cabecera Authorization no proporcionada o inválida"));
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    next(new HttpError(401, "Token inválido o expirado"));
  }
}