import { Server } from "socket.io";
import { getMessages, saveMessage } from "../controller/messageInsertion.controller";
import { saveEmojiClick } from "../controller/emoji.controller";

export const chatSocket = (io: Server) => {
    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

        socket.on("requestHistory", async ({ inq_id, boid_soid }) => {
            try {
                const history = await getMessages(inq_id, boid_soid);

                socket.emit("chatHistory", history);

            } catch (error: any) {
                console.error("Error fetching message history:", error);
                socket.emit("errorMessage", { message: "Failed to load chat history." });
            }
        });

        socket.on("sendMessage", async ({ inq_id, boid_soid, chat_and_comments_from_participant }) => {
            try {
                const messageBody = await saveMessage(inq_id, boid_soid, chat_and_comments_from_participant);

                io.emit("newMessage", messageBody);

                socket.emit("messageSaved", { message: "Message added successfully!", messageBody });
            } catch (error: any) {
                console.error("Error saving message:", error);
                socket.emit("errorMessage", { message: error.message || "Server error" });
            }
        });

        socket.on("sendEmoji", async ({ inq_id, boid_soid }) => {
            try {
                const emoji_id = Math.random().toFixed(2)
                const emojiBody = await saveEmojiClick(inq_id, boid_soid, emoji_id)

                io.emit("newEmoji", emojiBody);
                socket.emit("emojiSaved", { message: "Emoji added successfully!", emojiBody })
            } catch (error: any) {
                console.error("Error in saving emoji: ", error);
                socket.emit("errorMessage", { message: error.message || "Server error" })
            }
        })

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
}