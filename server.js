require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || "0.0.0.0";
const distPath = path.join(__dirname, "dist");
const bodyLimit = process.env.BODY_LIMIT || "10mb";
const renderUrl = process.env.RENDER_EXTERNAL_URL;
const clientOrigin = process.env.CLIENT_ORIGIN || renderUrl || "";

const allowedOrigins = new Set([clientOrigin].filter(Boolean));

app.set("trust proxy", 1);

// 미들웨어
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true)
        return
      }

      if (!allowedOrigins.size || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }

      callback(null, true)
    },
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
)
app.use(express.json({ limit: bodyLimit }))
app.use(express.urlencoded({ extended: true, limit: bodyLimit }))

app.use(express.static(distPath));

// 기본 라우트 (API 확인용)
app.get("/api", (req, res) => {
  res.json({ message: "백엔드 서버가 정상적으로 실행 중입니다!" });
});

app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    next()
    return
  }

  const indexPath = path.join(distPath, "index.html");
  if (!fs.existsSync(indexPath)) {
    res.status(500).json({
      message: "프론트엔드 dist 폴더를 찾을 수 없습니다. 먼저 frontend build를 실행하세요.",
    });
    return
  }

  res.sendFile(indexPath);
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
});
