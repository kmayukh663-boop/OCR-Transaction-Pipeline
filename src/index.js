import "dotenv/config";
import express from "express"; // 1. Import Express
import connectDB from "./src/config/db.js";
import "./src/bot/telegram.bot.js";

const app = express();

// 2. This is your "Health Check" endpoint
app.get("/", (req, res) => {
  res.send("Bot is running 24/7! 🚀");
});

// 3. Render gives you a special PORT automatically
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server and Bot are active on port ${PORT}`);
});

connectDB();