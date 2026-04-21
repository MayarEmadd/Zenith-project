import mongoose from "mongoose";
import { connectDB } from "../Backend/app/DB/connection.js";
import { Board } from "../Backend/app/DB/models/board.model.js";
import { Task } from "../Backend/app/DB/models/task.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const migrate = async () => {
    await connectDB();
    console.log("Starting Member Auto-Provisioning Migration...");
    
    const tasks = await Task.find({ assignTo: { $exists: true, $ne: [] } });
    let modifications = 0;

    for (let task of tasks) {
        if (!task.boardId) continue;
        const board = await Board.findById(task.boardId);
        if (!board) continue;

        let boardUpdated = false;
        for (let userId of task.assignTo) {
            const isMember = board.members.some(m => m.userId.toString() === userId.toString());
            if (!isMember) {
                board.members.push({ userId, role: "member" });
                boardUpdated = true;
                console.log(`Added implicit user ${userId} as official member to board '${board.title}'`);
                modifications++;
            }
        }
        if (boardUpdated) {
            await board.save();
        }
    }
    
    console.log(`Migration Complete. Auto-provisioned ${modifications} missing members.`);
    process.exit(0);
};

migrate();
