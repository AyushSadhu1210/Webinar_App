import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

const UserLogin = sequelize.define(
    "InquiryEmail",
    {
        e_id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
        },
        INQ_ID: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        working_fail: {
            type: DataTypes.TINYINT,
            allowNull: false,
            defaultValue: 1,
        },
        dnd_by_email: {
            type: DataTypes.SMALLINT,
            allowNull: false,
            defaultValue: 0,
        },
    },
    {
        tableName: "f_rl_inq_id_v_email",
        timestamps: false,
    }
);

export default UserLogin;
