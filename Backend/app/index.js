import express from "express";
import { connectDB } from "./DB/connection.js";
import userRouter from "./src/modules/user/user.router.js";
import taskRouter from "./src/modules/task/task.router.js";
import boardRouter from "./src/modules/board/board.router.js";
import listRouter from "./src/modules/list/list.router.js";
import dashboardRouter from "./src/modules/dashboard/dashboard.router.js";
import notificationRouter from "./src/modules/notification/notification.router.js";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import xssClean from "xss-clean";

import "./src/utils/cleanup.cron.js";
import { initSocket } from "./src/utils/socket.js";
import http from "http";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// CORS - لازم يكون أول حاجة
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "token"],
  }),
);
// app.use(cors());

// Security Middlewares
app.use(helmet()); // Secure HTTP headers
app.use(xssClean()); // Prevent XSS attacks

// Rate Limiting (1000 requests per 15 minutes per IP)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 1000,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
app.use(limiter);

// Logging Middleware
app.use(morgan("dev"));

app.use(express.json());

// Connect to DB
await connectDB();

// APIs user
app.use("/user", userRouter);

// APIs board
app.use("/board", boardRouter);

// APIs list
app.use("/list", listRouter);

// APIs task
app.use("/task", taskRouter);

// APIs Dashboard
app.use("/dashboard", dashboardRouter);

// APIs Notification
app.use("/notification", notificationRouter);

// handle not found page
app.all("*", (req, res, next) => {
  return res.status(404).json({ success: false, msg: "Page not found" });
});

// Global error handling
app.use((error, req, res, next) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    const messages = {
      email: "This email is already registered",
      phone: "This phone number is already exist",
      userName: "This username is already exist",
    };
    return res.status(400).json({
      success: false,
      msg: messages[field] || "This value already exists",
    });
  }
  const statusCode = error.cause || 500;
  console.error("GLOBAL ERROR HANDLER:", error);
  return res
    .status(statusCode)
    .json({ success: false, msg: error.message, stack: error.stack });
});

server.listen(port, () => console.log(`App listening on port ${port}!`));
