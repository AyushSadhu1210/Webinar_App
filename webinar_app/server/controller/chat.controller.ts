import AdminRepliesToParticipant from "../models/admin.message";
import { ChatMessage } from "../models/chatMessage.model";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";

export const saveChatOrEmoji = async (
    inq_id: string,
    boid_soid: string,
    chat_and_comments_from_participant?: string,
    emoji_ids?: number[],
    emoji_names?: string[],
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

export const getMessagesAndEmojis = async (inq_id: string, boid_soid: string, admin_id: string) => {
    const where = admin_id ? { BOID_SOID: boid_soid } : { INQ_ID: inq_id, BOID_SOID: boid_soid };

    const messages = await ChatMessage.findAll({
        where,
        order: [["date_time_when_participants_comment", "ASC"]],
        raw: true,
    });

    console.log("Fetched messages from DB:", messages[0]);
    return messages;
};


export const deleteMessage = async (participants_chat_and_comments_id: number, admin_id: number) => {
    if (!admin_id) throw new Error("Only admin can delete messages");

    const message = await ChatMessage.findOne({
        where: { participants_chat_and_comments_id }
    });

    if (!message) throw new Error("Message not found");

    await message.destroy();
    return { success: true, id: participants_chat_and_comments_id };
};


export const replyMessageToUser = async (
    participants_chat_and_comment_id: number,
    admin_id: number,
    comment_type_id: number,
    our_reply_to_chat_and_comments_from_participant: string,
    auto_date_time_of_our_reply: Date
) => {
    if (!admin_id) throw new Error("Only admin can reply");

    if (!participants_chat_and_comment_id)
        throw new Error("Cannot reply: participants_chat_and_comment_id is missing");

    const reply = await AdminRepliesToParticipant.create({
        participants_chat_and_comments_id: participants_chat_and_comment_id,
        comment_type_id,
        our_reply_to_chat_and_comments_from_participant,
        auto_date_time_of_our_reply,
    });


    return reply;
};
