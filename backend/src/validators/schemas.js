import { z } from "zod";

export const uuidSchema = z.string().uuid("Identificador UUID no válido");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener mínimo 2 caracteres").max(100),
  email: z.string().trim().email("Correo electrónico inválido").toLowerCase(),
  password: z.string().min(8, "Contraseña mínima de 8 caracteres").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Correo electrónico inválido").toLowerCase(),
  password: z.string().min(1, "Debe ingresar una contraseña"),
});

export const createConversationSchema = z.object({
  title: z.string().trim().max(100).optional(),
  memberIds: z.array(uuidSchema).min(1, "Debe incluir al menos a otro participante"),
});

export const createMessageSchema = z.object({
  content: z.string().trim().min(1, "El mensaje no puede estar vacío").max(4000),
  conversationId: uuidSchema.optional(),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: uuidSchema.optional(),
});