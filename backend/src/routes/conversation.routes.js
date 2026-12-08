import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  createConversation,
  getConversations,
  getMessages,
  postMessage,
} from "../controllers/conversation.controller.js";

const router = Router();

router.use(authMiddleware);

router.post("/", createConversation);
router.get("/", getConversations);
router.get("/:id/messages", getMessages);
router.post("/:id/messages", postMessage);

export default router;