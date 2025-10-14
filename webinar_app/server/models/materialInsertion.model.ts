import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.config";

export const MaterialInsertion = sequelize.define(
    "webi_hyb_material_to_share_for_selected_vid_in_material_tab", {
    material_link_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
    },
    video_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
    },
    at_what_time_to_show_in_material_tab: {
        type: DataTypes.TIME,
        allowNull: false,
    },
    material_description_and_links: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
    },
    order_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
},
    {
        tableName: "webi_hyb_material_to_share_for_selected_vid_in_material_tab",
        timestamps: false,
        freezeTableName: true,
    }
)