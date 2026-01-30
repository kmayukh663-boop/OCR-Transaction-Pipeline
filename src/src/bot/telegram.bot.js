import axios from "axios";
import TelegramBot from "node-telegram-bot-api";
import TelegramGroupMessage from "../models/TelegramGroupMessage.model.js";
import Transaction from "../models/Transaction.model.js";

const loginPayload = {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  recaptchaToken:
    "0cAFcWeA5EcthOcA4sEEXhQMXldu6GdLaKP74mZ0bGLhbfqoYcAAyNoopgkzQavE1XPTRkirSzJY06Q0RghQWkB-i93lVtfgxC9F54Ir3BGv0Vt4ZRe0yqQFiBVm6kJtX8lKwCWG-78crNFrZLOX5-gQ6wh-8qNITN9DUW524TzO6vtx_CV9DvZ3S31Beyrk00B62LX2zA6KQPc5yvvGfI-QptT6tpm5-C99M2AKV09a-KKkbwqFlUc-p7jkq6Vj1_s9OW4b8iXkahXPvKGIxJRiQjXJ7GdHKuFRtxhiE_avNJubwod1bsPk7KowfDjY-5ngat9rfk6E3sItgHA7pTiHOZHp4TISzMCLxcTDKHS-Xwy32egej_695xjHNDzqZD5b_0xFj8aUuyzFrTCsFI14GXXw1zLrAuQ_8_Y8vB6_YrACuMtunxdbd5M0UGbCYgpVx9LDb1Nxa7-1W89x17hwcOeoLCLqFlYqVyIqxvMz1e154OKbmx7jYdkTrN6VFlHOe2ITRhIjnDAMETeglStCshI8W3Hh9oBFLDhg5p1SRtyxpFp2K7qJ9Rs1s2TTIy0jsWFq-C4LgxeZBL4A43KP9Lc-tX2c4CsO6KgnIpxbkGchGVHdabYl8uyjtMYGvH6Cjqagsy9sUydNCIS3FieMUJEEQGJIxEVBjUWIb_M6Pb_aAIR_VEE6tPN1xwPJ5Mmt-kDD2PGyS199VSQWO__ivR2nNYKbSPAVZnqjax_NQQZrpCRPbq6Gp5UuDxRBtXyFglM5CKqlZbaXK-aaeso4cfzXakagtuAP7yfqWBGXrS6DtiiLk9x0w9W-7lRi1RJw96HOUCSyU589PGFmLYpLgu7y-Valb4kwoKpv7QaNO-YLhoCwcOisFvrGBHUlku89j92IQ_zvq4tG7Tod55GjG7zipcoxr2yxZUuk2Ktj16noCckQQm03itb_GluD84pVDQmsX5fPbrlxDBFrDJsjZvHaZmPr5I1808hs5FsV5nCWyzdzCVx-6f9Y_FnVTx-18L8rM4I2FQsThh6wujo-sjLaMGep7ovMVh2mquMHQvLFhUMcYBgrh611Xlbk7tTdmmuQabiybwfIDfNNwHnMyyjhhHCJVk_pvF4rRDKC1Zc_J8c0z-bFK4xZgDapTGQX5DTTVm1HTX0okaQy8O6eBkIrJyf500C3DSJKdvJdfXDBEN0cUKF24mZjujhhj0vLbRedIrIGNqEdI7yeUNXG1Po3-sfKcdUOC9e5pOqJAyAUlf35OE-VcXM8Yo8xBL7XkFFlcwqXEP1eXlQxt7FMjwWInlMPk0x3tz0uSU08eZOnqEg_25YerjTCn6O6_TYUuM0mup9N96Z9forODkiwLrtopBnN9Hp87jY3pcStVk_no6d5Tl6JFWtY3opLhNXdQs-0kYt7G4BflqUno_gUsRc72G5p2JCfIWtL4dvktwhCkbt-L3rBcBaFSKJT5uN34zWwvW2Mw-l6xZqEgJzCxRNp1ivkHOBuF6UI8dsF75rzahE2Yfpq7NVxocy3rJ6eiYEQDpAiFi7QD7FKI0a3B3CM-Q377JpH-aK0uBg7xKLT0zGegT9k8",
};
const PayoutEndpoint = "https://admin.kwicpe.com/api/v1/payout/status";
const PayinEndpoint =
  "https://admin.kwicpe.com/api/v1/payments/status?isLookup=true";

const payoutPayload = {
  merchantRefNo: null,
  transactionId: null,
};
const payinPayload = {
  orderId: null,
  transactionId: null,
};

// ---- SEARCH TYPE OPTIONS ----
const SEARCH_TYPES = [
  "requestOrderId",
  "transactionId",
  "responseUTR",
  "referenceId",
];

const searchDataFields = {
  orderId: "orderId",
  orgName: "orgName",
  "Merchant Name": "alias",
  "PG Name": "pg",
  "Transaction Mode": "request",
  type: "type",
  "Amount(₹)": "requestAmount",
  Status: "responseStatus",
  "Transaction Date": "createdAt",
  "Updated Date": "updatedAt",
  transactionId: "transactionId",
  refId: "referenceId",
};
const statusDataFields = {
  UTR: "UTR",
  json_status: "RESPONSE_STATUS",
  json_message: "RESPONSE_MESSAGE",
  json_TRANSACTION_ID: "TRANSACTION_ID",
  json_MERCHANT_REF_NO: "MERCHANT_REF_NO",
};
let accessToken = null;
const MAX_RETRIES = 3;
/* ================= HELPERS ================= */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, {
  polling: true,
});

console.log("🤖 Telegram Group Bot Started");

function pickFields(source, fieldMap) {
  const result = {};
  for (const [excelKey, apiKey] of Object.entries(fieldMap)) {
    if (apiKey === "request" || apiKey === "resposne") {
      const parsed = JSON.parse(source?.[apiKey]);

      if (excelKey === "Transaction Mode") {
        result[excelKey] = parsed?.transactionMode ?? "";
      }
      if (excelKey === "Status") {
        result[excelKey] = parsed?.RESPONSE_STATUS ?? "";
      }
    } else {
      result[excelKey] = source?.[apiKey] ?? "";
    }
  }
  return result;
}

async function searchTxnById(searchType, id) {
  const res = await axios.get(
    `https://admin.kwicpe.com/api/v1/admin/transactions/get-txn-by-field?field=${searchType}&id=${id}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  return res?.data?.[0];
}

async function searchTransactions(id) {
  try {
    /* -------- PROCESS ORDERS -------- */

    console.log(`\n➡ Processing ${id}`);

    let txnData = null;
    let statusRes = null;

    try {
      txnData = await searchTxnById(SEARCH_TYPES[0], id);
      await sleep(150);
      if (Object.keys(txnData).length === 0) {
        txnData = await searchTxnById(SEARCH_TYPES[1], id);
        await sleep(150);
      }
      if (Object.keys(txnData).length === 0) {
        txnData = await searchTxnById(SEARCH_TYPES[3], id);
        await sleep(150);
      }
      if (Object.keys(txnData).length === 0) {
        txnData = await searchTxnById(SEARCH_TYPES[2], id); //UTR
        await sleep(150);
      }

      if (!txnData) throw new Error("Transaction not found");
    } catch (err) {
      console.log("❌ Search failed", err.message);
    }

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        if (txnData.type === "payout") {
          payoutPayload.merchantRefNo = txnData.referenceId;
          payoutPayload.transactionId = txnData.transactionId;
          statusRes = await axios.post(PayoutEndpoint, payoutPayload);
        } else {
          payinPayload.orderId = txnData.orderId;
          payinPayload.transactionId = txnData.transactionId;
          statusRes = await axios.post(PayinEndpoint, payinPayload);
        }

        break; // ✅ success
      } catch (err) {
        console.log(
          `⚠ Status failed (attempt ${attempt + 1}/${MAX_RETRIES + 1})`,
        );

        if (attempt === MAX_RETRIES) break;

        txnData = await searchTxnById(SEARCH_TYPES[0], id);
        await sleep(150);
        if (Object.keys(txnData).length === 0) {
          txnData = await searchTxnById(SEARCH_TYPES[1], id);
          await sleep(150);
        }
        if (Object.keys(txnData).length === 0) {
          txnData = await searchTxnById(SEARCH_TYPES[3], id);
          await sleep(150);
        }
        if (Object.keys(txnData).length === 0) {
          txnData = await searchTxnById(SEARCH_TYPES[2], id); //UTR
          await sleep(150);
        }
      }
    }

    const row = {
      ...pickFields(txnData, searchDataFields),
      ...pickFields(statusRes?.data, statusDataFields),
    };

    if (!statusRes) row["Status API"] = "FAILED";

    console.log("row", row);
    return row;
  } catch (err) {
    console.error("Fatal Error:", err.message || err);
  }
}

bot.on("message", async (msg) => {
  try {
    // ❌ Ignore private chats
    if (msg.chat.type === "private") return;
    // ❌ Ignore albums (multiple images)
    if (msg.media_group_id) return;

    const chatId = msg.chat.id; // negative id
    const text = msg.text || "";

    let messageType = "other";
    if (text) messageType = "text";
    if (text?.startsWith("/")) messageType = "command";
    if (msg.photo) messageType = "photo";
    if (msg.document) messageType = "document";

    console.log("caption", msg.caption);

    // 🔍 PROCESS MESSAGE
    const processedText = text?.trim();
    let image = {};

    // 📷 SINGLE IMAGE ONLY
    if (msg.photo) {
      // highest resolution image
      const photo = msg.photo[msg.photo.length - 1];

      // 1️⃣ Get file path
      const file = await bot.getFile(photo.file_id);

      // 2️⃣ Download image
      const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;

      const response = await axios.get(fileUrl, {
        responseType: "arraybuffer",
      });

      // 3️⃣ Convert to base64
      const base64Image = Buffer.from(response.data).toString("base64");

      image = {
        base64: base64Image,
        mimeType: response.headers["content-type"],
        size: response.data.length,
      };

      console.log("with image");
      // 🤖 Optional response
      // await bot.sendMessage(msg.chat.id, "✅ Image received and saved");
    }
    // 💾 SAVE TO DATABASE
    const telegramGroupMessage = await TelegramGroupMessage.create({
      chatId,
      chatTitle: msg.chat.title,
      messageId: msg.message_id,

      userId: msg.from?.id,
      username: msg.from?.username,
      firstName: msg.from?.first_name,
      lastName: msg.from?.last_name,

      text: processedText,
      caption: msg.caption || "",
      messageType,
      image,
      rawPayload: msg,
    });
    await sleep(80);
    let searchResult = null;
    if (msg.caption) {
      /* -------- LOGIN -------- */
      const loginRes = await axios.post(
        "https://admin.kwicpe.com/api/v1/admin/auth/login",
        loginPayload,
      );

      accessToken = loginRes?.data?.accessToken;
      console.log("🔐 Logged in successfully");
      await sleep(100);
      searchResult = await searchTransactions(msg.caption);
    }
    if (searchResult) {
      const mappedTransaction = {
        orderId: searchResult.orderId,
        orgName: searchResult.orgName,

        merchantName: searchResult["Merchant Name"],
        pgName: searchResult["PG Name"],
        transactionMode: searchResult["Transaction Mode"],

        type: searchResult.type,

        amount: Number(searchResult["Amount(₹)"]),
        status: searchResult.Status,

        transactionDate: new Date(searchResult["Transaction Date"]),
        updatedDate: new Date(searchResult["Updated Date"]),

        transactionId: searchResult.transactionId,
        refId: searchResult.refId,
        telegramId: telegramGroupMessage._id.toString(),

        utr: searchResult.UTR || "",
        utrStatus: searchResult.UTR === "" ? false : true,
        jsonStatus: searchResult.json_status,
        jsonMessage: searchResult.json_message,
        jsonTransactionId: searchResult.json_TRANSACTION_ID,
        jsonMerchantRefNo: searchResult.json_MERCHANT_REF_NO || "",
        image: {},
      };

      await Transaction.create(mappedTransaction);
      await sleep(80);
    }

    console.log(
      "✅ Message saved to database--> caption-->",
      msg.caption || "",
    );

    // 🤖 OPTIONAL BOT RESPONSE
    // if (processedText === "ping") {
    //   await bot.sendMessage(chatId, "pong 🏓");
    // }
  } catch (error) {
    console.error("❌ Bot Error:", error);
  }
})
  
export default bot;
