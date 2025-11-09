import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const ChatMessage = sequelize.define("ChatMessage", {
    participants_chat_and_comments_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    INQ_ID: DataTypes.BIGINT,
    BOID_SOID: DataTypes.INTEGER,
    chat_and_comments_from_participant: DataTypes.TEXT,
    emoji_id: DataTypes.STRING(100),
    emoji_name: DataTypes.STRING(255),
    date_time_when_participants_comment: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
}, {
    tableName: "webi_hyb_stored_comments_of_participants_typing_in_chat_tab",
    timestamps: false,
});


