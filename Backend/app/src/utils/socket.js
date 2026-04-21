import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../../DB/models/user.model.js";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));

      const payload = jwt.verify(token, process.env.SECRET_KEY);
      const user = await User.findById(payload.id);
      
      if (!user) return next(new Error("User not found"));
      
      socket.user = user;
      socket.join(user._id.toString()); // Join a room with their userId for targeted notifications
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.user.userName} (${socket.id})`);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.userName}`);
    });
  });

  return io;
};

export const getIo = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

export const emitNotification = (userId, type, payload) => {
  const io = getIo();
  io.to(userId.toString()).emit("notification", { type, payload });
};
