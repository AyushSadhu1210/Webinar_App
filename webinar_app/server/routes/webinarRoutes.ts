import express from "express";
import { registerController } from "../controller/register.controller";

const router = express.Router();
router.get("/join-webinar", registerController);

export default router;
