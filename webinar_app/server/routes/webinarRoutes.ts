import express from "express";
import { registerController } from "../controller/register.controller";
import { userLeaveController } from "../controller/userLeave.controller";

const router = express.Router();
router.get("/join-webinar", registerController);
router.post("/user-leave", userLeaveController)

export default router;
