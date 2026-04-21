import mongoose from "mongoose";
import { connectDB } from "../Backend/app/DB/connection.js";
import { Task } from "../Backend/app/DB/models/task.model.js";
import { List } from "../Backend/app/DB/models/list.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const migrate = async () => {
    try {
        await connectDB();
        
        // Find tasks that don't have boardId or where boardId is null
        const tasks = await Task.find({ 
            $or: [
                { boardId: { $exists: false } },
                { boardId: null }
            ]
        });
        
        console.log(`Found ${tasks.length} tasks without boardId`);

        if (tasks.length === 0) {
            console.log("No tasks need migration.");
            process.exit(0);
        }

        for (const task of tasks) {
            const list = await List.findById(task.listId);
            if (list) {
                task.boardId = list.boardId;
                await task.save();
                console.log(`Updated task "${task.title}" (_id: ${task._id}) with boardId: ${list.boardId}`);
            } else {
                console.warn(`Warning: Could not find list for task "${task.title}" (_id: ${task._id})`);
            }
        }

        console.log("Migration successfully finished.");
        process.exit(0);
    } catch (err) {
        console.error("Migration failed with error:", err);
        process.exit(1);
    }
};

migrate();
