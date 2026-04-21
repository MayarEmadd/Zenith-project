import { List } from "../../../DB/models/list.model.js";
import { Board } from "../../../DB/models/board.model.js";
import { Task } from "../../../DB/models/task.model.js";

// helper function to check board membership
const checkBoardAccess = async (boardId, userId, next) => {
    const board = await Board.findById(boardId);
    if (!board) {
        next(new Error("Board not found", { cause: 404 }));
        return null;
    }

    const isMember = board.members.some(m => m.userId.toString() === userId.toString());
    const isOwner = board.createdBy.toString() === userId.toString();
    
    // Also allow access if user has any assigned task on this board
    const hasAssignedTask = await Task.exists({ boardId: board._id, assignTo: userId });

    if (!isMember && !isOwner && !hasAssignedTask) {
        next(new Error("Not authorized to view or modify this board's lists", { cause: 403 }));
        return null;
    }

    return board;
};

// create list
export const createList = async (req, res, next) => {
    const { title, boardId } = req.body;

    const board = await checkBoardAccess(boardId, req.user._id, next);
    if (!board) return;

    const list = await List.create({ title, boardId });

    return res.status(201).json({
        success: true,
        msg: "List created successfully",
        results: { list }
    });
};

// get lists for a board
export const getLists = async (req, res, next) => {
    const { boardId } = req.params;

    const board = await checkBoardAccess(boardId, req.user._id, next);
    if (!board) return;

    // populate lists with their tasks
    const lists = await List.find({ boardId });
    // we can either fetch tasks here or aggregate. Let's send lists
    // and rely on tasks API or we just fetch tasks using mongoose aggregate. For simplicity, we just send lists.

    return res.status(200).json({
        success: true,
        results: { lists }
    });
};

// update list
export const updateList = async (req, res, next) => {
    const { listId } = req.params;
    const { title } = req.body;

    const list = await List.findById(listId);
    if (!list) return next(new Error("List not found", { cause: 404 }));

    const board = await checkBoardAccess(list.boardId, req.user._id, next);
    if (!board) return;

    list.title = title;
    await list.save();

    return res.status(200).json({
        success: true,
        msg: "List updated successfully",
        results: { list }
    });
};

// delete list and cascade its tasks
export const deleteList = async (req, res, next) => {
    const { listId } = req.params;

    const list = await List.findById(listId);
    if (!list) return next(new Error("List not found", { cause: 404 }));

    const board = await checkBoardAccess(list.boardId, req.user._id, next);
    if (!board) return;

    // delete tasks
    await Task.deleteMany({ listId });

    // delete list
    await list.deleteOne();

    return res.status(200).json({
        success: true,
        msg: "List and associated tasks deleted successfully"
    });
};
