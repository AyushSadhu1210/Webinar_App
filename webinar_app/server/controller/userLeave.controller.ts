import { IsUserOnline } from "../models/IsuserOnline"

export const userLeaveController = async (req: any, res: any) => {
    try {
        const { inq_id } = req.query;

        await IsUserOnline.destroy({ where: { INQ_ID: inq_id } });

        return res.status(200).json({ message: "User marked as offline" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error marking user offline" });
    }
}