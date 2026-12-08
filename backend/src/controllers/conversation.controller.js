import * as conversationService from "../services/conversation.service.js";
import * as messageService from "../services/message.service.js";
import { broadcastMessage } from "../sockets/chat.socket.js";
import {
  createConversationSchema,
  createMessageSchema,
  paginationSchema,
  uuidSchema,
} from "../validators/schemas.js";

export async function createConversation(req, res, next) {
  try {
    const validated = createConversationSchema.parse(req.body);
    const conversation = await conversationService.createConversation(req.userId, validated);
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
}

export async function getConversations(req, res, next) {
  try {
    const conversations = await conversationService.listUserConversations(req.userId);
    res.status(200).json(conversations);
  } catch (error) {
    next(error);
  }
}

export async function getMessages(req, res, next) {
  try {
    const conversationId = uuidSchema.parse(req.params.id);
    const pagination = paginationSchema.parse(req.query);
    const result = await messageService.listMessages(req.userId, conversationId, pagination);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function postMessage(req, res, next) {
  try {
    const conversationId = uuidSchema.parse(req.params.id);
    const validated = createMessageSchema.parse(req.body);
    const message = await messageService.createMessage(req.userId, {
      ...validated,
      conversationId,
    });

    const io = req.app.get("io");
    if (io) {
      broadcastMessage(io, message).catch((err) =>
        console.error("Fallo de emisión Socket:", err)
      );
    }

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
}