import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
const SECRET_KEY = process.env.JWT_SECRET || "secret_key";

export const videoStreaming = (req: any, res: any) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).send("Unauthorized");
    }

    const token = authHeader.split(" ")[1];
    try {
        jwt.verify(token, SECRET_KEY);
    } catch (err) {
        return res.status(403).send("Invalid or expired token");
    }

    const { filename } = req.params;
    const filePath = path.join(process.cwd(), "output", filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("File not found");
    }

    if (filename.endsWith(".m3u8")) {
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    } else if (filename.endsWith(".ts")) {
        res.setHeader("Content-Type", "video/mp2t");
    }

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
}