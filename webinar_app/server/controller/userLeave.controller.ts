import { IsUserOnline } from "../models/IsuserOnline";

export const userLeaveController = async (req: any, res: any) => {
    const { inq_id } = req.body;

    if (!inq_id) {
        return res.status(400).json({ message: "inq_id is required" });
    }

    try {
        const deleted = await IsUserOnline.destroy({
            where: { INQ_ID: inq_id },
        });

        if (deleted) {
            return res.status(200).json({ message: "User removed successfully" });
        } else {
            return res.status(404).json({ message: "User not found or already removed" });
        }
    } catch (err) {
        console.error("Error removing user:", err);
        res.status(500).json({ message: "Server error", error: err });
    }
};
