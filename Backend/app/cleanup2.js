import mongoose from "mongoose";
import { Task } from "./DB/models/task.model.js";
import { Board } from "./DB/models/board.model.js";

async function cleanup() {
  await mongoose.connect('mongodb://127.0.0.1:27017/zenith');
  const tasks = await Task.find({});
  let removedCount = 0;
  
  for (const task of tasks) {
    if (!task.boardId || !task.assignTo || task.assignTo.length === 0) continue;
    
    const board = await Board.findById(task.boardId);
    if (!board) continue;
    
    const memberIds = board.members.map(m => m.userId.toString());
    
    const validAssignees = task.assignTo.filter(userId => memberIds.includes(userId.toString()));
    
    if (validAssignees.length !== task.assignTo.length) {
      task.assignTo = validAssignees;
      await task.save();
      removedCount++;
    }
  }
  console.log(`Cleaned up ${removedCount} tasks.`);
  process.exit(0);
}

cleanup();
