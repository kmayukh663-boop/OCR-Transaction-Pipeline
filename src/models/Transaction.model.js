import mongoose from "mongoose";

const OcrResultSchema = new mongoose.Schema(
  {
    beneficiary_name: {
      type: String,
    },
    utr: {
      type: String,
    },
    amount: {
      type: Number,
      default: null,
    },
    date_time: {
      type: String, // keeping as string since it's not ISO formatted
    },
    description_uuid: {
      type: String,
    },
    upi_id: {
      type: String,
    },
    ocr_processing_status: {
      type: String,
      enum: ["success", "failed", "pending"],
      required: true,
    },
    rawPayload: {
      type: Object,
    },
  },
  { _id: false }, // prevents extra _id inside ocr_result
);

const transactionSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      index: true,
    },

    orgName: {
      type: String,
      required: true,
    },

    merchantName: {
      type: String,
      alias: "Merchant Name",
    },

    pgName: {
      type: String,
      alias: "PG Name",
    },

    transactionMode: {
      type: String,
      alias: "Transaction Mode",
    },

    type: {
      type: String,
      enum: ["payin", "payout"],
      required: true,
    },

    amount: {
      type: Number,
      alias: "Amount(₹)",
      required: true,
    },

    status: {
      type: String,
      alias: "Status",
    },

    transactionDate: {
      type: String,
      alias: "Transaction Date",
    },

    updatedDate: {
      type: String,
      alias: "Updated Date",
    },

    transactionId: {
      type: String,
    },

    refId: {
      type: String,
    },
    telegramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TelegramGroupMessage",
    },
    utr: {
      type: String,
      alias: "UTR",
      default: "",
    },

    utrStatus: {
      type: Boolean,
      alias: "UTR status",
      default: false,
    },

    jsonStatus: {
      type: String,
      alias: "json_status",
    },

    jsonMessage: {
      type: String,
      alias: "json_message",
    },

    jsonTransactionId: {
      type: String,
      alias: "json_TRANSACTION_ID",
    },

    jsonMerchantRefNo: {
      type: String,
      alias: "json_MERCHANT_REF_NO",
      default: "",
    },
    ocr_result: {
      type: OcrResultSchema,
    },
    ocr_processing_status: {
      type: String,
      enum: ["pending", "processing", "success", "failed"],
      default: "pending",
    },

    image: {
      base64: String,
      mimeType: String,
      size: Number,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt automatically
  },
);

export default mongoose.model("Transaction", transactionSchema);
