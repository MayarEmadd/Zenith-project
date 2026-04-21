import { Task } from "../../../DB/models/task.model.js";
import { Board } from "../../../DB/models/board.model.js";
import { Notification } from "../../../DB/models/notification.model.js";

import mongoose from "mongoose";

export const getStats = async (req, res, next) => {
    const userId = req.user._id;
    const { boardId, priority } = req.query;

    // 1. Task counts (where user is owner or assigned)
    const taskMatch = { 
        $or: [
            { userId: userId }, 
            { assignTo: { $in: [userId] } } 
        ] 
    };

    if (boardId) {
        taskMatch.boardId = new mongoose.Types.ObjectId(boardId);
    }
    
    if (priority) {
        taskMatch.priority = priority;
    }
    
    // Using aggregation to group by status
    const statusCounts = await Task.aggregate([
        { $match: taskMatch },
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // 2. Task counts by priority
    const priorityCounts = await Task.aggregate([
        { $match: taskMatch },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
    ]);

    // 3. Number of Boards user is in
    const boardCount = await Board.countDocuments({
        "members.userId": userId
    });

    // 4. Overdue tasks
    const overdueCount = await Task.countDocuments({
        ...taskMatch,
        status: { $ne: "done" },
        deadline: { $lt: new Date() }
    });

    // 5. Productivity Trend (completed tasks per day of the current week)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const productivityStats = await Task.aggregate([
        { 
            $match: { 
                ...taskMatch, 
                status: "done",
                updatedAt: { $gte: sevenDaysAgo } 
            } 
        },
        {
            $group: {
                _id: { $dayOfWeek: "$updatedAt" },
                count: { $sum: 1 }
            }
        }
    ]);

    // Map MongoDB day numbers (1=Sun, 7=Sat) to chart labels
    const dayMap = { 1: "Sun", 2: "Mon", 3: "Tue", 4: "Wed", 5: "Thu", 6: "Fri", 7: "Sat" };
    const productivityTrend = [2, 3, 4, 5, 6, 7, 1].map(dayNum => ({
        name: dayMap[dayNum],
        tasks: productivityStats.find(s => s._id === dayNum)?.count || 0
    }));

    // 6. Get recent tasks assigned specifically to this user
    const recentAssignedTasks = await Task.find({ assignTo: { $in: [userId] } })
        .populate('boardId', 'title')
        .populate('userId', 'userName')
        .sort({ updatedAt: -1 })
        .limit(5);

    // Format the response beautifully
    const stats = {
        totalTasks: statusCounts.reduce((acc, curr) => acc + curr.count, 0),
        statusBreakdown: {
            toDo: statusCounts.find(s => s._id === "toDo")?.count || 0,
            doing: statusCounts.find(s => s._id === "doing")?.count || 0,
            done: statusCounts.find(s => s._id === "done")?.count || 0,
        },
        priorityBreakdown: {
            Low: priorityCounts.find(p => p._id === "Low")?.count || 0,
            Medium: priorityCounts.find(p => p._id === "Medium")?.count || 0,
            High: priorityCounts.find(p => p._id === "High")?.count || 0,
        },
        boardsCount: boardCount,
        overdueTasks: overdueCount,
        productivityTrend,
        recentAssignedTasks
    };

    return res.status(200).json({
        success: true,
        stats
    });
};
