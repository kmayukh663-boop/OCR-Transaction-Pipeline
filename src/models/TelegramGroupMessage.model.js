import mongoose from "mongoose";

const telegramGroupMessageSchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true }, // group id
    chatTitle: { type: String },
    messageId: { type: Number },

    mediaGroupId: { type: String }, // ⭐ album id

    userId: { type: String },
    username: { type: String },
    firstName: { type: String },
    lastName: { type: String },

    text: { type: String },
    caption: { type: String },
    messageType: {
      type: String,
      enum: ["text", "command", "photo", "document", "other"],
      default: "text",
    },

    image: {
      base64: String,
      mimeType: String,
      size: Number,
    },

    isGroup: { type: Boolean, default: true },
    rawPayload: { type: Object },
  },
  { timestamps: true }
);

export default mongoose.model(
  "TelegramGroupMessage",
  telegramGroupMessageSchema
);
