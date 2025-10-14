import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const MessageInsertion = sequelize.define(
    "webi_hyb_stored_comments_of_participants_typing_in_chat_tab",
    {
        participants_chat_and_comments_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        INQ_ID: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
        BOID_SOID: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        chat_and_comments_from_participant: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        date_time_when_participants_comment: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        tableName: "webi_hyb_stored_comments_of_participants_typing_in_chat_tab",
        timestamps: false,
        freezeTableName: true,
    }
);
