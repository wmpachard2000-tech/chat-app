import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUserSelect } from "../utils/public-user.js";

export async function requireMembership(userId, conversationId) {
  const member = await prisma.conversationMember.findUnique({
    where: {
      userId_conversationId: { userId, conversationId },
    },
  });

  if (!member) {
    throw new HttpError(403, "No perteneces a esta conversación");
  }
}

export async function createConversation(currentUserId, { title, memberIds }) {
  const uniqueMemberIds = Array.from(new Set([currentUserId, ...memberIds]));

  if (uniqueMemberIds.length < 2) {
    throw new HttpError(400, "Una conversación requiere al menos dos participantes");
  }

  const foundCount = await prisma.user.count({
    where: { id: { in: uniqueMemberIds } },
  });

  if (foundCount !== uniqueMemberIds.length) {
    throw new HttpError(400, "Uno o más miembros indicados no existen");
  }

  return prisma.conversation.create({
    data: {
      title,
      members: {
        create: uniqueMemberIds.map((id) => ({ userId: id })),
      },
    },
    include: {
      members: {
        include: { user: { select: publicUserSelect } },
      },
    },
  });
}

export async function listUserConversations(userId) {
  return prisma.conversation.findMany({
    where: {
      members: { some: { userId } },
    },
    include: {
      members: {
        include: { user: { select: publicUserSelect } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}