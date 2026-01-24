import mongoose from "mongoose";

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
    image: {
      base64: String,
      mimeType: String,
      size: Number,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt automatically
  }
);

export default mongoose.model("Transaction", transactionSchema);
