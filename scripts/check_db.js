import mongoose from "mongoose";
import { connectDB } from "../Backend/app/DB/connection.js";
import { List } from "../Backend/app/DB/models/list.model.js";
import { Task } from "../Backend/app/DB/models/task.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const check = async () => {
    await connectDB();
    const boardId = "69e555afca5588c3aefa22f8";
    const lists = await List.find({ boardId });
    const tasks = await Task.find({ boardId });
    console.log(`Board ${boardId}:`);
    console.log(`Lists found: ${lists.length}`);
    lists.forEach(l => console.log(` - List: ${l.title} (_id: ${l._id})`));
    console.log(`Tasks found: ${tasks.length}`);
    tasks.forEach(t => console.log(` - Task: ${t.title} (listId: ${t.listId})`));
    process.exit(0);
};

check();
