import { Server } from "socket.io";
import { saveChatOrEmoji, getMessagesAndEmojis } from "../controller/chat.controller";

export const registerSocketHandlers = (io: Server) => {
    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

        socket.on("requestHistory", async ({ inq_id, boid_soid, admin_id }) => {
            try {
                const history = await getMessagesAndEmojis(inq_id, boid_soid, admin_id);
                socket.emit("chatHistory", history);
            } catch (error: any) {
                console.error("Error fetching history:", error);
                socket.emit("errorMessage", { message: error.message });
            }
        });

        socket.on("sendMessage", async ({ inq_id, boid_soid, message, emoji_ids, emoji_names }) => {
            try {
                const messageBody = await saveChatOrEmoji(
                    inq_id,
                    boid_soid,
                    message,
                    emoji_ids,
                    emoji_names
                );
                io.emit("newMessage", messageBody);
                socket.emit("messageSaved", {
                    message: "Message/Emoji saved successfully!",
                    messageBody,
                });
            } catch (error: any) {
                console.error("Error saving chat/emoji:", error);
                socket.emit("errorMessage", { message: error.message });
            }
        });

        socket.on("joinVideoRoom", (roomId) => {
            socket.join(roomId);
            console.log(`${socket.id} joined video room: ${roomId}`);
        });

        socket.on("videoAction", ({ roomId, action }) => {
            console.log(`Video action: ${action} for room: ${roomId}`);
            socket.to(roomId).emit("videoActionSync", { action });
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
};
