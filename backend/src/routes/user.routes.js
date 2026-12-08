import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { getUsers } from "../controllers/user.controller.js";

const router = Router();

router.use(authMiddleware);
router.get("/", getUsers);

export default router;