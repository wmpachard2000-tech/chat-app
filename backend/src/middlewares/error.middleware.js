import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export function errorMiddleware(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }

  if (err instanceof ZodError) {
    const issues = err.issues || err.errors || [];
    return res.status(400).json({
      message: "Entrada inválida",
      errors: issues.map((i) => ({
        field: i.path?.join(".") || "campo",
        message: i.message,
      })),
    });
  }

  console.error("Error no controlado:", err);
  return res.status(500).json({ message: "Error interno del servidor" });
}