import { Server } from "socket.io";
import { saveChatOrEmoji, getMessagesAndEmojis, deleteMessage, replyMessageToUser } from "../controller/chat.controller";

export const registerSocketHandlers = (io: Server) => {
    const roomStates = new Map();

    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

        socket.on("requestHistory", async ({ inq_id, boid_soid, admin_id }) => {
            try {
                const history = await getMessagesAndEmojis(inq_id, boid_soid, admin_id);
                socket.emit("chatHistory", history);
            } catch (error: any) {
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
            } catch (error: any) {
                socket.emit("errorMessage", { message: error.message });
            }
        });

        socket.on("deleteMessage", async (data) => {
            console.log("DeleteMessage socket data:", data);
            try {
                const { participants_chat_and_comments_id, admin_id } = data;
                const deleted = await deleteMessage(participants_chat_and_comments_id, admin_id);
                io.emit("deleteMessage", deleted);
            } catch (error: any) {
                console.error("Delete message error:", error);
                socket.emit("errorMessage", { message: error.message });
            }
        });


        socket.on("replyMessage", async ({
            participants_chat_and_comment_id,
            admin_id,
            commentcomment_type_id,
            our_reply_to_chat_and_comments_from_participant,
            auto_date_time_of_our_reply,
        }) => {
            try {
                const data = await replyMessageToUser(
                    participants_chat_and_comment_id,
                    admin_id,
                    commentcomment_type_id,
                    our_reply_to_chat_and_comments_from_participant,
                    auto_date_time_of_our_reply,
                );
                io.emit("replyMessage", data)
            } catch (error: any) {
                socket.emit("errorMessage: ", error.message)
            }
        })

        socket.on("joinVideoRoom", (roomId) => {
            socket.join(roomId);
            console.log(`${socket.id} joined video room: ${roomId}`);

            const state = roomStates.get(roomId);
            if (state) socket.emit("videoActionSync", state);
        });

        socket.on("videoAction", ({ roomId, action, time }) => {
            if (!roomId) return;
            const state = { action, time };
            roomStates.set(roomId, state);
            socket.to(roomId).emit("videoActionSync", state);
        });

        socket.on("videoProgress", ({ roomId, time }) => {
            const state = roomStates.get(roomId);
            if (state && state.action === "play") {
                state.time = time;
                roomStates.set(roomId, state);
            }
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
};
