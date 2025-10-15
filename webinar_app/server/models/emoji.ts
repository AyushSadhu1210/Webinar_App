import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const Emoji = sequelize.define("webi_hyb_emojis_and_smilies", {
    emoji_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    emoji_name: { type: DataTypes.STRING, allowNull: false },
    emoji_image: { type: DataTypes.STRING, allowNull: false },
    emoji_type: { type: DataTypes.TINYINT, allowNull: false },
    msg_type_id: { type: DataTypes.INTEGER, allowNull: false },
    comment: { type: DataTypes.STRING, allowNull: false },
    order_by: { type: DataTypes.INTEGER, allowNull: false },
}, {
    tableName: "webi_hyb_emojis_and_smilies",
    timestamps: false
});
