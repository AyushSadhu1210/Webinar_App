import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const IsUserOnline = sequelize.define("webi_hyb_temp_is_user_online", {
    online_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    INQ_ID: {
        type: DataTypes.BIGINT,
        allowNull: false,
    },
    video_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
}, {
    tableName: "webi_hyb_temp_is_user_online",
    timestamps: false,
});
