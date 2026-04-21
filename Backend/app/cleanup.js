import mongoose from "mongoose";
import { Task } from "./DB/models/task.model.js";
import { Board } from "./DB/models/board.model.js";

async function cleanup() {
  await mongoose.connect('mongodb://127.0.0.1:27017/zenith');
  const boards = await Board.find();
  for (const board of boards) {
      const memberIds = board.members.map(m => m.userId.toString());
      await Task.updateMany(
          { boardId: board._id, assignTo: { $nin: memberIds } },
          { $pull: { assignTo: { $nin: memberIds } } }
      );
  }
  console.log('Cleanup completed');
  process.exit(0);
}

cleanup();
