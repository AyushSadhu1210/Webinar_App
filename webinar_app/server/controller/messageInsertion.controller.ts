import { Op } from "sequelize";
import { MessageInsertion } from "../models/messageInsertion.model";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";
import { IsUserOnline } from "../models/IsuserOnline";

export const saveMessage = async (
    inq_id: string,
    boid_soid: string,
    chat_and_comments_from_participant: string
) => {
    if (!inq_id || !boid_soid) throw new Error("inq_id and boid_soid are required");
    if (!chat_and_comments_from_participant) throw new Error("Message is empty!");

    const record = await SemiExpressInterest.findOne({
        where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
    });

    if (!record) throw new Error("Invalid webinar link");

    const messageBody = await MessageInsertion.create({
        INQ_ID: inq_id,
        BOID_SOID: boid_soid,
        chat_and_comments_from_participant,
    });

    return messageBody;
};

export const getMessages = async (inq_id: any, boid_soid: any) => {
    if (!inq_id || !boid_soid) {
        throw new Error("inq_id and boid_soid are required");
    }

    try {
        const insertTime = await IsUserOnline.findOne({
            where: {
                INQ_ID: inq_id
            }
        })
        const time = insertTime?.get("updated_at")
        console.log("login time:", time)
        const messages = await MessageInsertion.findAll({
            where: {
                INQ_ID: inq_id,
                BOID_SOID: boid_soid,
                date_time_when_participants_comment: { [Op.gte]: time },
            },
            attributes: ['chat_and_comments_from_participant']
        });

        return messages;

    } catch (error) {
        console.error("Error fetching messages:", error);
        throw new Error("Failed to fetch messages");
    }
};


