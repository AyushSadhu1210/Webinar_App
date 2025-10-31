import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";


const AdminRepliesToParticipant = sequelize.define(
    "webi_hyb_our_replies_to_participant_typing_in_chat_tab",
    {
        our_reply_to_participants_comment_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        participants_chat_and_comments_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
        comment_type_id: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },
        our_reply_to_chat_and_comments_from_participant: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        auto_date_time_of_our_reply: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        timestamps: false,
        freezeTableName: true,
    }
);

export default AdminRepliesToParticipant;
