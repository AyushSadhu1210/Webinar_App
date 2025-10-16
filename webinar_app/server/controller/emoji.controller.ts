import { Request, Response } from "express";
import { Emoji } from "../models/emoji";
import { PseudoEmoji } from "../models/pseudoEmoji";
import { EmojiClick } from "../models/emojiClick";

export const saveEmojiClick = async (inq_id: any, boid_soid: any, emoji_id: any) => {
    try {
        if (!inq_id || !boid_soid || !emoji_id)
            throw new Error("inq_id or boid_soid or emoji_id are missing");

        const saved = await EmojiClick.create({ INQ_ID: inq_id, BOID_SOID: boid_soid, emoji_id });
        return saved
    } catch (error: any) {
        console.error(error);
        throw new Error(error.message)
    }
};


export const getAllEmojis = async (req: Request, res: Response) => {
    const emojis = await Emoji.findAll({ order: [["order_by", "ASC"]] });
    res.status(200).json(emojis);
};


export const getPseudoEmojis = async (req: Request, res: Response) => {
    const { video_id } = req.query;
    const emojis = await PseudoEmoji.findAll({ where: { video_id } });
    res.status(200).json(emojis);
};
