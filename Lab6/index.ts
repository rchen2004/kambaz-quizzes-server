import mongoose from "mongoose";
import TodoRoutes from "./todos";

export default function Lab6(app) {
  TodoRoutes(app);
  // reports connection status only; never send the connection string itself
  app.get("/lab6/connection", (req, res) => {
    if (!process.env.DATABASE_CONNECTION_STRING) {
      res.json({
        mongo: false,
        database: "not configured",
        note: "DATABASE_CONNECTION_STRING is not set.",
      });
      return;
    }
    res.json({
      mongo: mongoose.connection.readyState === 1,
      database: mongoose.connection.name,
    });
  });
}
