import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const SemiExpressInterest = sequelize.define(
    "semi_express_interest",
    {
        semi_interest_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
            primaryKey: true, // Tell Sequelize this is the PK
            autoIncrement: true
        },
        INQ_ID: {
            type: DataTypes.BIGINT,
            allowNull: true
        },
        BOID_SOID: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        semi_inq_receipt_dt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        MID: {
            type: DataTypes.TINYINT,
            allowNull: false
        },
        Inq_Sts_id: {
            type: DataTypes.TINYINT,
            allowNull: false,
            defaultValue: 0
        },
    },
    {
        tableName: "semi_express_interest",
        timestamps: false, // your table has no createdAt/updatedAt
        freezeTableName: true // prevents pluralization
    }
);
