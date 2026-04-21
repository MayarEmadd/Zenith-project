import { connectDB } from "../Backend/app/DB/connection.js";
import { Token } from "../Backend/app/DB/models/token.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const get = async () => {
    await connectDB();
    const token = await Token.findOne({ isValid: true }).sort({ createdAt: -1 });
    if (token) {
        console.log(`ACCESS_TOKEN: ${token.token}`);
    } else {
        console.log("No token found");
    }
    process.exit(0);
};

get();
