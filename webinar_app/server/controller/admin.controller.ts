import Admin from "../models/admin.model";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Request, Response } from "express";

const jwtsecret: string = process.env.JWT_SECRET || "secret_key"

export const admin_signup = async (req: Request, res: Response) => {

    try {
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({ message: "Username and password are required." });
            return;
        }

        const is_exists = await Admin.findOne({
            where: { username }
        })

        if (is_exists) {
            res.status(400).json({ message: "Username already exists." });
            return;
        }

        const hashed_password = await bcrypt.hash(password, 10);

        const newAdmin = await Admin.create({
            username,
            password_hash: hashed_password,
            status: "active",
        })

        res.status(201).json({
            message: "Admin registered successfully!",
            admin: {
                id: newAdmin.getDataValue('admin_id'),
                username: newAdmin.getDataValue('username'),
            },
        });
    } catch (error) {
        console.log("Signup error: ", error);
        res.status(500).json({
            message: "Internal server error!",
        }
        )
        return;
    }
}


export const admin_signin = async (req: Request, res: Response) => {

    try {
        const { admin_user_name, admin_user_pw } = req.body;

        if (!admin_user_name || !admin_user_pw) {
            res.status(400).json({ message: "Username and password are required." });
            return;
        }

        const admin = await Admin.findOne({
            where: { admin_user_name },
        });

        if (!admin) {
            res.status(400).json({
                message: "Admin not found!"
            })
        };

        if (admin_user_pw !== admin?.getDataValue("admin_user_pw")) {
            res.status(401).json({ message: "Invalid credentials!" })
            return;
        }
        const token = jwt.sign(
            {
                admin_id: admin?.getDataValue("admin_id"),
                admin_user_name: admin?.getDataValue("admin_user_name"),
            },
            jwtsecret,
            { expiresIn: "1h" }
        )

        await admin?.update({ last_login_at: new Date() });
        const url = `http://localhost:5173/webinar/?admin_id=${admin?.getDataValue("admin_id")}&BOID_SOID=25`;

        res.status(200).json({
            message: "Login successful.",
            token,
            admin: {
                id: admin?.getDataValue("admin_id"),
                admin_user_name: admin?.getDataValue("admin_user_name"),
                status: admin?.getDataValue("status"),
            },
            url: url,
        });

    } catch (error) {
        console.log("Signin error: ", error);
        res.status(500).json({ message: "Internal server error!" });
    }
}


