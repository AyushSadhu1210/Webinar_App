import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

const BatchSeminar = sequelize.define(
    "BatchSeminar",
    {
        BOID_SOID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },
        BCID_SCID: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },
        Event_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        Batch_NO: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        Start_Dt_time: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        End_Dt_time: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        semi_address_small: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        Country_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        State_id: {
            type: DataTypes.BIGINT,
            allowNull: true,
        },
        City_id: {
            type: DataTypes.BIGINT,
            allowNull: true,
        },
        centre_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        faculties: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        facility: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        fees: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        Comment: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        client_name_id: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        sponsorship_type: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },
        video_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        tableName: "a_batch_seminar_org_id_boid_siod",
        timestamps: false,
    }
);

export default BatchSeminar;
