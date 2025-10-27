import { IsUserOnline } from "../models/IsuserOnline";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";

export const registerController = async (req: any, res: any) => {
    const { inq_id, boid_soid } = req.query;

    if (!inq_id || !boid_soid) {
        return res.status(400).json({ message: "inq_id and boid_soid are required" });
    }

    try {
        const record = await SemiExpressInterest.findOne({
            where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
        });

        if (!record) return res.status(404).json({ message: "Invalid webinar link" });

        const existingUser = await IsUserOnline.findOne({ where: { INQ_ID: inq_id } });

        if (existingUser) {
            if (existingUser.get("video_id") !== Number(boid_soid)) {
                return res.status(403).json({ message: "Link is already being used!" });
            } else {
                existingUser.set("updated_at", new Date());
                await existingUser.save();
            }
        }
        else {
            await IsUserOnline.create({
                INQ_ID: inq_id,
                video_id: boid_soid,
                updated_at: new Date(),
            });
        }

        return res.status(200).json({
            message: "Access granted.",
            link: `http://localhost:5173/webinar?INQ_ID=${inq_id}&BOID_SOID=${boid_soid}`,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err });
    }
};


