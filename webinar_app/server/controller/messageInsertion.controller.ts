import { MessageInsertion } from "../models/messageInsertion.model";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";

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

