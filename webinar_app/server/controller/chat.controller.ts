// controller/chat.controller.ts
import { Op } from "sequelize";
import { ChatMessage } from "../models/chatMessage.model";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";
import { IsUserOnline } from "../models/IsuserOnline";

// Save either chat message or emoji
export const saveChatOrEmoji = async (
    inq_id: string,
    boid_soid: string,
    chat_and_comments_from_participant?: string,
    emoji_ids?: number[], // numerical IDs
    emoji_names?: string[] // emoji names
) => {
    if (!inq_id || !boid_soid)
        throw new Error("inq_id and boid_soid are required");

    const record = await SemiExpressInterest.findOne({
        where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
    });
    if (!record) throw new Error("Invalid webinar link");

    if (!chat_and_comments_from_participant && (!emoji_ids || !emoji_ids.length))
        throw new Error("Either message or emoji must be provided!");

    const messageBody = await ChatMessage.create({
        INQ_ID: inq_id,
        BOID_SOID: boid_soid,
        chat_and_comments_from_participant: chat_and_comments_from_participant || null,
        emoji_id: emoji_ids && emoji_ids.length ? emoji_ids.join(",") : null,
        emoji_name: emoji_names && emoji_names.length ? emoji_names.join(",") : null,
    });

    return messageBody;
};

// Get all messages/emojis after user login time
export const getMessagesAndEmojis = async (inq_id: any, boid_soid: any, admin_id?: any) => {
    if (admin_id) {
        // Admin view → see all chats for this video (any user)
        return ChatMessage.findAll({
            where: { BOID_SOID: boid_soid },
            order: [["date_time_when_participants_comment", "ASC"]],
        });
    }

    if (!inq_id || !boid_soid)
        throw new Error("inq_id and boid_soid are required");

    const messages = await ChatMessage.findAll({
        where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
        order: [["date_time_when_participants_comment", "ASC"]],
    });

    return messages;
};

