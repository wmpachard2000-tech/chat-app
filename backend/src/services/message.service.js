import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUserSelect } from "../utils/public-user.js";
import { requireMembership } from "./conversation.service.js";

export async function createMessage(senderId, { conversationId, content }) {
  await requireMembership(senderId, conversationId);

  return prisma.message.create({
    data: {
      content: content.trim(),
      senderId,
      conversationId,
    },
    include: {
      sender: { select: publicUserSelect },
    },
  });
}

export async function listMessages(userId, conversationId, { limit, before }) {
  await requireMembership(userId, conversationId);

  let cursor = undefined;
  if (before) {
    const cursorRecord = await prisma.message.findUnique({ where: { id: before } });
    if (!cursorRecord || cursorRecord.conversationId !== conversationId) {
      throw new HttpError(400, "El cursor 'before' no pertenece a esta conversación");
    }
    cursor = { id: before };
  }

  const take = limit + 1;
  const messagesDesc = await prisma.message.findMany({
    where: { conversationId },
    take,
    skip: cursor ? 1 : 0,
    cursor,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      sender: { select: publicUserSelect },
    },
  });

  let nextCursor = null;
  if (messagesDesc.length > limit) {
    const nextItem = messagesDesc.pop();
    nextCursor = nextItem.id;
  }

  return {
    messages: messagesDesc.reverse(),
    nextCursor,
  };
}