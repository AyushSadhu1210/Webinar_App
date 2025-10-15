import { Request, Response } from "express";
import { Emoji } from "../models/emoji";
import { PseudoEmoji } from "../models/pseudoEmoji";
import { EmojiClick } from "../models/emojiClick";

export const saveEmojiClick = async (req: Request, res: Response) => {
    try {
        const { INQ_ID, BOID_SOID, emoji_id } = req.body;

        if (!INQ_ID || !BOID_SOID || !emoji_id)
            return res.status(400).json({ message: "Missing required fields" });

        const saved = await EmojiClick.create({ INQ_ID, BOID_SOID, emoji_id });
        res.status(200).json({ message: "Emoji click saved", data: saved });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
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
