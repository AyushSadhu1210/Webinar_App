import { Server } from "socket.io";
import { saveMessage } from "../controller/messageInsertion.controller";
import { EmojiClick } from "../models/emojiClick";


export const chatSocket = (io: Server) => {
    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

        // 🗨️ Handle Chat Message
        socket.on("sendMessage", async ({ inq_id, boid_soid, chat_and_comments_from_participant }) => {
            try {
                const messageBody = await saveMessage(inq_id, boid_soid, chat_and_comments_from_participant);
                io.emit("newMessage", messageBody);
            } catch (error: any) {
                socket.emit("errorMessage", { message: error.message || "Server error" });
            }
        });

        // 😀 Handle Emoji Reaction
        socket.on("sendEmoji", async ({ INQ_ID, BOID_SOID, emoji_id }) => {
            try {
                // Save emoji click
                await EmojiClick.create({ INQ_ID, BOID_SOID, emoji_id });

                // Broadcast this emoji event to everyone
                io.emit("showEmoji", { emoji_id });
            } catch (error) {
                console.error("Error saving emoji:", error);
            }
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
};
