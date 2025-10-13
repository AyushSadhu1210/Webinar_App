import { Sequelize } from "sequelize";

export const sequelize = new Sequelize("webinar_app", "root", "root123", {
  host: "localhost",
  dialect: "mysql",
});

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully!");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};
