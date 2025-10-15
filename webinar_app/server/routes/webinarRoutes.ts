import express from "express";
import { registerController } from "../controller/register.controller";
import { userLeaveController } from "../controller/userLeave.controller";
import { getMessages } from "../controller/messageInsertion.controller";
import { getAllEmojis, getPseudoEmojis, saveEmojiClick } from "../controller/emoji.controller";

const router = express.Router();
router.get("/join-webinar", registerController);
router.post("/user-leave", userLeaveController)
router.get("/get-messages", getMessages)
router.get("/emojis", getAllEmojis)
router.get("/pseudo-emojis", getPseudoEmojis)
router.post("/emoji-click", saveEmojiClick)
export default router;
