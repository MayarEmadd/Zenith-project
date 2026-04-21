import { Board } from "../../../DB/models/board.model.js";
import { List } from "../../../DB/models/list.model.js";
import { Task } from "../../../DB/models/task.model.js";
import { User } from "../../../DB/models/user.model.js";

// create board
export const createBoard = async (req, res, next) => {
  const { title, description } = req.body;

  const board = await Board.create({
    title,
    description,
    createdBy: req.user._id,
    members: [{ userId: req.user._id, role: "admin" }]
  });

  return res.status(201).json({
    success: true,
    msg: "Board created successfully",
    results: { board },
  });
};

// update board
export const updateBoard = async (req, res, next) => {
  const { boardId } = req.params;
  const { title, description } = req.body;

  const board = await Board.findById(boardId);
  if (!board) return next(new Error("Board not found", { cause: 404 }));

  // check if user is admin
  const isMember = board.members.find(m => m.userId.toString() === req.user._id.toString());
  if (!isMember || isMember.role !== "admin") {
    if (board.createdBy.toString() !== req.user._id.toString()) {
        return next(new Error("Only board admin can update", { cause: 403 }));
    }
  }

  if (title) board.title = title;
  if (description !== undefined) board.description = description;

  await board.save();

  return res.status(200).json({
    success: true,
    msg: "Board updated successfully",
    results: { board },
  });
};

// get user boards
export const getBoards = async (req, res, next) => {
  // Find all tasks assigned to the user to get their board IDs
  const assignedTasks = await Task.find({ assignTo: req.user._id });
  const assignedBoardIds = assignedTasks.map(t => t.boardId);

  const boards = await Board.find({
    $or: [
        { "members.userId": req.user._id },
        { _id: { $in: assignedBoardIds } }
    ]
  }).populate("members.userId", "userName email").populate("createdBy", "userName email");

  return res.status(200).json({
    success: true,
    results: { boards },
  });
};

// get single board
export const getBoard = async (req, res, next) => {
    const { boardId } = req.params;
    const board = await Board.findById(boardId).populate("members.userId", "userName email");
    if (!board) return next(new Error("Board not found", { cause: 404 }));

    // check if user is a member
    const isMember = board.members.some(m => {
        const mUId = m.userId?._id || m.userId;
        return mUId && mUId.toString() === req.user._id.toString();
    });

    // Also allow access if user has any assigned task on this board
    const hasAssignedTask = await Task.exists({ boardId, assignTo: req.user._id });

    if (!isMember && board.createdBy.toString() !== req.user._id.toString() && !hasAssignedTask) {
        return next(new Error("Not authorized to view this board", { cause: 403 }));
    }

    return res.status(200).json({ success: true, results: { board } });
};

// delete board (Cascade delete)
export const deleteBoard = async (req, res, next) => {
  const { boardId } = req.params;

  const board = await Board.findById(boardId);
  if (!board) return next(new Error("Board not found", { cause: 404 }));

  if (board.createdBy.toString() !== req.user._id.toString()) {
      return next(new Error("Only board owner can delete", { cause: 403 }));
  }

  // cascade delete lists and tasks
  const lists = await List.find({ boardId });
  const listIds = lists.map(l => l._id);

  // delete tasks associated with these lists
  await Task.deleteMany({ listId: { $in: listIds } });

  // delete lists
  await List.deleteMany({ boardId });

  // delete board
  await board.deleteOne();

  return res.status(200).json({
    success: true,
    msg: "Board and all associated lists and tasks deleted successfully",
  });
};

export const addMember = async (req, res, next) => {
  const { boardId } = req.params;
  const { email, role = "member" } = req.body; // default to regular member

  const board = await Board.findById(boardId);
  if (!board) return next(new Error("Board not found", { cause: 404 }));

  // Check Admin Access
  const isMember = board.members.find(m => m.userId.toString() === req.user._id.toString());
  if (!isMember || isMember.role !== "admin") {
    if (board.createdBy.toString() !== req.user._id.toString()) {
        return next(new Error("Only board admin can add members", { cause: 403 }));
    }
  }

  // Find User by Email
  const userToAdd = await User.findOne({ email });
  if (!userToAdd) return next(new Error("User with this email not found", { cause: 404 }));

  // Check if already member
  const alreadyMember = board.members.some(m => m.userId.toString() === userToAdd._id.toString());
  if (alreadyMember) return next(new Error("User is already a member of this board", { cause: 400 }));

  board.members.push({ userId: userToAdd._id, role });
  await board.save();

  // Return populated board to update UI immediately
  const updatedBoard = await Board.findById(boardId).populate("members.userId", "userName email");

  return res.status(200).json({
    success: true,
    msg: "Member added successfully",
    results: { board: updatedBoard }
  });
};

export const removeMember = async (req, res, next) => {
  const { boardId, memberUserId } = req.params;

  const board = await Board.findById(boardId);
  if (!board) return next(new Error("Board not found", { cause: 404 }));

  // Check Admin Access
  const isMember = board.members.find(m => m.userId.toString() === req.user._id.toString());
  if (!isMember || isMember.role !== "admin") {
    if (board.createdBy.toString() !== req.user._id.toString()) {
        return next(new Error("Only board admin can remove members", { cause: 403 }));
    }
  }

  // Prevent removing the board creator
  if (memberUserId === board.createdBy.toString()) {
      return next(new Error("Cannot remove the board creator", { cause: 400 }));
  }

  // Filter out the member
  board.members = board.members.filter(m => m.userId.toString() !== memberUserId);
  await board.save();

  // IMPORTANT: Unassign this user from all tasks in this board
  await Task.updateMany(
    { boardId: boardId, assignTo: memberUserId },
    { $pull: { assignTo: memberUserId } }
  );

  // Return populated board
  const updatedBoard = await Board.findById(boardId).populate("members.userId", "userName email");

  return res.status(200).json({
    success: true,
    msg: "Member removed successfully",
    results: { board: updatedBoard }
  });
};
