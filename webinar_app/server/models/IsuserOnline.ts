import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const IsUserOnline = sequelize.define(
    "IsUserOnline",
    {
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
        },
    },
    {
        tableName: "webi_hyb_temp_is_user_online",
        timestamps: false, // since you're manually managing updated_at
    }
);
