import { connectDB } from "../Backend/app/DB/connection.js";
import { User } from "../Backend/app/DB/models/user.model.js";
import { Token } from "../Backend/app/DB/models/token.model.js";
import dotenv from "dotenv";

dotenv.config({ path: "../Backend/app/.env" });

const get = async () => {
    const identifier = process.argv[2];
    
    if (!identifier) {
        console.log("Usage: node get_token_contributor.js <email_or_username>");
        process.exit(1);
    }

    await connectDB();
    
    // Find by email or username
    const user = await User.findOne({ 
        $or: [{ email: identifier }, { userName: identifier }] 
    });

    if (user) {
        const token = await Token.findOne({ userId: user._id, isValid: true }).sort({ createdAt: -1 });
        if (token) {
            console.log(`\n Found Token for: ${user.userName} (${user.email})`);
            console.log(`ACCESS_TOKEN: ${token.token}`);
        } else {
            console.log(`No valid token found for ${user.userName}. Please login in the browser first.`);
        }
    } else {
        console.log(`User with identifier "${identifier}" not found in database.`);
    }
    process.exit(0);
};

get();
