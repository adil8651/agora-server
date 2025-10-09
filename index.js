// server/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const {
  RtcTokenBuilder,
  RtcRole,
  RtmTokenBuilder,
  RtmRole,
} = require("agora-access-token");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://agora-icecream.netlify.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow non-browser clients (like curl)
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());

const APP_ID = process.env.AGORA_APP_ID;
const APP_CERT = process.env.AGORA_APP_CERT; // keep secret
const PORT = process.env.PORT || 5000;

// returns { rtcToken, rtmToken, uid }
app.get("/token", (req, res) => {
  const channelName = req.query.channel || "demo-channel";
  const uid = req.query.uid
    ? String(req.query.uid)
    : "user_" + Math.floor(Math.random() * 100000);

  const expirationInSeconds = 3600;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationInSeconds;

  const rtcToken = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERT,
    channelName,
    uid,
    RtcRole.PUBLISHER,
    privilegeExpiredTs
  );

  const rtmUid = String(uid);
  const rtmToken = RtmTokenBuilder.buildToken(
    APP_ID,
    APP_CERT,
    rtmUid,
    RtmRole.RTM_USER,
    privilegeExpiredTs
  );

  res.json({ rtcToken, rtmToken, uid });
});

app.listen(PORT, () => console.log(`Token server running on ${PORT}`));
