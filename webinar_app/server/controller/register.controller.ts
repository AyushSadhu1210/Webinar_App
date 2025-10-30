import { Request, Response } from "express";
import { IsUserOnline } from "../models/IsuserOnline";
import { SemiExpressInterest } from "../models/semiExpressInterest.model";
import Admin from "../models/admin.model";
import BatchSeminar from "../models/webinar.model";

export const registerController = async (req: Request, res: Response) => {
    const { inq_id, boid_soid, admin_id } = req.query;

    if ((!inq_id && !admin_id) || !boid_soid) {
        return res
            .status(400)
            .json({ message: "inq_id/admin_id and boid_soid are required" });
    }

    try {
        if (inq_id) {
            const record = await SemiExpressInterest.findOne({
                where: { INQ_ID: inq_id, BOID_SOID: boid_soid },
            });

            if (!record)
                return res.status(404).json({ message: "Invalid webinar link" });

            const rightWebinar = BatchSeminar.findOne({ where: { BOID_SOID: boid_soid } });

            if (!rightWebinar) {
                return res.status(404).json({ message: "Webinar not found!" })
            }

            const existingUser = await IsUserOnline.findOne({
                where: { INQ_ID: inq_id },
            });

            if (existingUser) {
                if (existingUser.get("video_id") !== Number(boid_soid)) {
                    return res.status(403).json({ message: "Link is already being used!" });
                } else {
                    existingUser.set("updated_at", new Date());
                    await existingUser.save();
                }
            } else {
                await IsUserOnline.create({
                    INQ_ID: inq_id,
                    video_id: boid_soid,
                    updated_at: new Date(),
                });
            }

            return res.status(200).json({
                message: "Access granted (user).",
                link: `http://localhost:5173/webinar?INQ_ID=${inq_id}&BOID_SOID=${boid_soid}`,
            });
        }

        if (admin_id) {
            const existingAdmin = await Admin.findOne({ where: { admin_id } });

            if (!existingAdmin) {
                return res.status(404).json({ message: "Admin not found!" });
            }

            return res.status(200).json({
                message: "Access granted (admin).",
                link: `http://localhost:5173/webinar?admin_id=${admin_id}&BOID_SOID=${boid_soid}`,
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err });
    }
};
