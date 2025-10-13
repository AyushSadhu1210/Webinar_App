import { SemiExpressInterest } from "../models/semiExpressInterest.model";

const liveSessions = new Set<string>()

export const registerController = async (req: any, res: any) => {
    const { inq_id, boid_soid } = req.query;

    if (!inq_id || !boid_soid) {
        return res.status(400).json({ message: "inq_id and boid_soid are required" });
    }

    try {
        const record = await SemiExpressInterest.findOne({
            where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
        });

        if (!record) {
            return res.status(404).json({ message: "Invalid webinar link" });
        }

        const key = `${inq_id}-${boid_soid}`
        if (liveSessions.has(key)) {
            return res.status(403).json({ message: "This link is already being used." });
        }


        liveSessions.add(key);
        await record.update({ isLive: true });

        return res.status(200).json({
            message: "Access granted. You may enter the webinar.",
            link: `https://example.com/online-live-webinar?INQ_ID=${inq_id}&BOID_SOID=${boid_soid}`,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error", error });
    }
}