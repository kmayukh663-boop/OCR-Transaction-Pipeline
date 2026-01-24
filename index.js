import "dotenv/config";
import connectDB from "./src/config/db.js";
import "./src/bot/telegram.bot.js";

connectDB();

console.log("🚀 Server running");
