import mongoose from "mongoose";
import { connectDB } from "../Backend/app/DB/connection.js";
import { Board } from "../Backend/app/DB/models/board.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const check = async () => {
    await connectDB();
    const boards = await Board.find({});
    console.log("All boards:");
    boards.forEach(b => console.log(` - ${b.title} (_id: ${b._id}) owner: ${b.createdBy}`));
    process.exit(0);
};

check();
