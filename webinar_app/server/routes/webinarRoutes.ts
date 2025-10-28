import express from "express";
import { registerController } from "../controller/register.controller";
import { userLeaveController } from "../controller/userLeave.controller";
import { getMessagesAndEmojis, saveChatOrEmoji } from "../controller/chat.controller";
import { admin_signin, admin_signup } from "../controller/admin.controller";
import { user_signin } from "../controller/user.controller";


const router = express.Router();

router.get("/join-webinar", registerController);
router.post("/user-leave", userLeaveController);

router.get("/get-messages", async (req, res) => {
    const { inq_id, boid_soid } = req.query;
    try {
        const messages = await getMessagesAndEmojis(inq_id, boid_soid);
        res.status(200).json(messages);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/send-message", async (req, res) => {
    const { inq_id, boid_soid, message, emoji_id } = req.body;
    try {
        const saved = await saveChatOrEmoji(inq_id, boid_soid, message, emoji_id);
        res.status(201).json(saved);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/signup", admin_signup);
router.post("/adminSignin", admin_signin);
router.post("/signin", user_signin);
// router.get("/video/stream", streamVideo)


export default router;
