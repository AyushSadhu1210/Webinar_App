import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const PseudoEmoji = sequelize.define("webi_hyb_pseudo_emojis_to_show_in_chat_and_in_video_at_what_time", {
    webi_psudo_emoji_time_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    video_id: { type: DataTypes.INTEGER, allowNull: false },
    msg_type_id_for_emoji: { type: DataTypes.INTEGER, allowNull: false },
    no_of_emojis_to_display: { type: DataTypes.TINYINT, allowNull: false },
    START_time_of_pseudo_msg: { type: DataTypes.TIME, allowNull: false },
    END_time_of_pseudo_msg: { type: DataTypes.TIME, allowNull: false },
    emoji_to_display_in_chat_or_over_video: { type: DataTypes.TINYINT, allowNull: false },
}, {
    tableName: "webi_hyb_pseudo_emojis_to_show_in_chat_and_in_video_at_what_time",
    timestamps: false
});
