import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

const Admin = sequelize.define(
    "Admin",
    {
        admin_id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
        },
        admin_user_name: {
            type: DataTypes.STRING(200),
            allowNull: false,
            unique: true,
        },
        admin_user_pw: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },
        all_pg_id: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        comment: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    },
    {
        tableName: "user_admin_log_in",
        timestamps: false,
    }
);

export default Admin;
