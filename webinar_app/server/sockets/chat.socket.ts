import { Server } from "socket.io";
import { saveMessage } from "../controller/messageInsertion.controller";

export const chatSocket = (io: Server) => {
    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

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

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
}