import express from "express";
import { registerController } from "../controller/register.controller";
import { userLeaveController } from "../controller/userLeave.controller";
import { getMessagesAndEmojis, saveChatOrEmoji } from "../controller/chat.controller";
import { admin_signin, admin_signup } from "../controller/admin.controller";
import { user_signin } from "../controller/user.controller";
import { videoStreaming } from "../controller/videoStreaning.controller";

const router = express.Router();

router.get("/join-webinar", registerController);
router.post("/user-leave", userLeaveController);
router.post("/signup", admin_signup);
router.post("/adminSignin", admin_signin);
router.post("/signin", user_signin);
router.get("/secure-hls/:filename", videoStreaming);

export default router;
