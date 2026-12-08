import { verifyToken } from "../utils/jwt.js";
import { prisma } from "../config/prisma.js";
import { createMessage } from "../services/message.service.js";

export function configureChatSocket(io) {
  // Middleware de autenticación para la conexión WebSocket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Autenticación requerida"));
      }

      const payload = verifyToken(token);
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        return next(new Error("Usuario no encontrado"));
      }

      socket.data.userId = user.id;
      socket.data.tokenExp = payload.exp;
      next();
    } catch {
      next(new Error("Token inválido o expirado"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    // Unir al socket a su sala personal
    socket.join(`user:${userId}`);

    // Programar la desconexión exacta cuando expire el JWT
    const msToExpire = socket.data.tokenExp * 1000 - Date.now();
    let expirationTimer;
    if (msToExpire > 0) {
      expirationTimer = setTimeout(() => {
        socket.disconnect(true);
      }, msToExpire);
    } else {
      socket.disconnect(true);
      return;
    }

    // Recepción y persistencia del mensaje
    socket.on("message:send", async (data, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};

      try {
        if (!data?.conversationId || !data?.content) {
          return reply({ ok: false, error: "Datos incompletos" });
        }

        const message = await createMessage(socket.data.userId, {
          conversationId: data.conversationId,
          content: data.content,
        });

        try {
          await broadcastMessage(io, message);
        } catch (emitErr) {
          console.error("Error al emitir evento:", emitErr);
        }

        reply({ ok: true, message });
      } catch (err) {
        reply({ ok: false, error: err.message || "No se pudo enviar el mensaje" });
      }
    });

    socket.on("disconnect", () => {
      if (expirationTimer) clearTimeout(expirationTimer);
    });
  });
}

// Emisión exclusiva a los miembros de la conversación
export async function broadcastMessage(io, message) {
  const members = await prisma.conversationMember.findMany({
    where: { conversationId: message.conversationId },
    select: { userId: true },
  });

  const rooms = members.map((m) => `user:${m.userId}`);
  io.to(rooms).emit("message:new", message);
}