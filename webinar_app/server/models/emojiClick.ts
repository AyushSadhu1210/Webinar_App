import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";


export const EmojiClick = sequelize.define("webi_hyb_emoji_clicked_by_participants", {
    emoji_clicked_by_participants_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    INQ_ID: { type: DataTypes.BIGINT, allowNull: false },
    BOID_SOID: { type: DataTypes.INTEGER, allowNull: false },
    emoji_id: { type: DataTypes.TINYINT, allowNull: false },
}, {
    tableName: "webi_hyb_emoji_clicked_by_participants",
    timestamps: false
});
