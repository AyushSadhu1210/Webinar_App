import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import webinarRoutes from "./routes/webinarRoutes";
import { connectDB } from "./config/db.config";
import { chatSocket } from "./sockets/chat.socket";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", webinarRoutes);

connectDB();


const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
    },
});

chatSocket(io);

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
