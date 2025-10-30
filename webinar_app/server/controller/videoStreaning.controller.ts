import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
const SECRET_KEY = process.env.JWT_SECRET || "secret_key";

export const videoStreaming = (req: any, res: any) => {
    console.log("🎥 Incoming video request:", req.params.filename);

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        console.error("No or invalid token");
        return res.status(401).send("Unauthorized");
    }

    const token = authHeader.split(" ")[1];
    try {
        jwt.verify(token, SECRET_KEY);
    } catch (err: any) {
        console.error("Token verification failed:", err.message);
        return res.status(403).send("Invalid or expired token");
    }

    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), "output", filename);
    console.log("Looking for:", filePath);

    if (!fs.existsSync(filePath)) {
        console.error("File not found:", filePath);
        return res.status(404).send("File not found");
    }

    if (filename.endsWith(".m3u8")) {
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    } else if (filename.endsWith(".ts")) {
        res.setHeader("Content-Type", "video/mp2t");
    }

    const stream = fs.createReadStream(filePath);
    stream.on("open", () => {
        console.log("Streaming:", filename);
        stream.pipe(res);
    });

    stream.on("error", (err) => {
        console.error("Stream error:", err.message);
        res.status(500).send("Error streaming file");
    });
};
