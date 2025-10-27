import { Request, Response } from "express";
import UserLogin from "../models/userLogin.model";
import jwt from "jsonwebtoken"

const jwtsecret: string = process.env.JWT_SECRET || "secret_key"

export const user_signin = async (req: Request, res: Response) => {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ message: "Email and password are required." });
            return;
        }

        const user = await UserLogin.findOne({
            where: { email },
        });

        if (!user) {
            res.status(400).json({
                message: "User not found!"
            })
        };

        if (password !== user?.getDataValue("password")) {
            res.status(401).json({ message: "Invalid credentials!" })
            return;
        }

        const token = jwt.sign(
            {
                user_id: user?.getDataValue("e_id"),
                email: user?.getDataValue("email"),
            },
            jwtsecret,
            { expiresIn: "1h" }
        )

        const inq_id = user?.getDataValue("INQ_ID")
        const unique_url = `http://localhost:5000/webinar?INQ_ID=${inq_id}&BOID_SOID=2`
        res.status(200).json({
            message: "Login successful.",
            token,
            url: unique_url,
            user: {
                id: user?.getDataValue("e_id"),
                email: user?.getDataValue("email"),
                INQ_ID: inq_id,
            },
        });
    } catch (error) {
        console.log("Signin error: ", error);
        res.status(500).json({ message: "Internal server error!" });
    }
}