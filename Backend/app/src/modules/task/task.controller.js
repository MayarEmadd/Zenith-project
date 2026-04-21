import { Task } from "../../../DB/models/task.model.js";
import { User } from "../../../DB/models/user.model.js";
import { List } from "../../../DB/models/list.model.js";
import { Board } from "../../../DB/models/board.model.js";
import { emitNotification } from "../../utils/socket.js";
import { Notification } from "../../../DB/models/notification.model.js";

// Helper to send DB notification + Realtime
const notifyUsers = async (userIds, content, type, relatedId, fromUserId) => {
    // filter out the user who did the action
    const targets = userIds.filter(id => id.toString() !== fromUserId.toString());
    
    for (const userId of targets) {
        const notif = await Notification.create({
            userId,
            content,
            type,
            relatedId
        });
        emitNotification(userId, type, notif);
    }
};

export const addTask = async (req, res, next) => {
  console.log("Adding task with body:", req.body);
  const { title, description, status, priority, listId, assignToEmails, deadline } = req.body;

  // Verify list & board access
  const list = await List.findById(listId);
  if (!list) return next(new Error("List not found", { cause: 404 }));

  const board = await Board.findById(list.boardId);
  const isMember = board.members.some(m => m.userId.toString() === req.user._id.toString());
  const isOwner = board.createdBy.toString() === req.user._id.toString();

  if (!isMember && !isOwner) {
      return next(new Error("Not authorized to add task to this list", { cause: 403 }));
  }

  // Resolve assignees emails to ObjectIds
  const assignTo = [];
  if (assignToEmails && assignToEmails.length > 0) {
      const users = await User.find({ email: { $in: assignToEmails } });
      assignTo.push(...users.map(u => u._id));

      // Auto-Provisioning Architecture: Ensure assignees are board members
      let boardUpdated = false;
      for (const userId of assignTo) {
          const isUserMember = board.members.some(m => m.userId.toString() === userId.toString());
          if (!isUserMember) {
              board.members.push({ userId, role: "member" });
              boardUpdated = true;
          }
      }
      if (boardUpdated) await board.save();
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    listId,
    boardId: list.boardId, // Added boardId from list
    userId: req.user._id,
    assignTo,
    deadline,
    activityLog: [{ action: "Task created", userId: req.user._id }]
  });

  // Notify assigned users
  if (assignTo.length > 0) {
      await notifyUsers(assignTo, `You were assigned to a new task: ${title}`, "task_assigned", task._id, req.user._id);
  }

  // Fetch fully populated task to return
  const populatedTask = await Task.findById(task._id)
    .populate({ path: "userId", select: "userName email" })
    .populate({ path: "assignTo", select: "userName email" })
    .populate({ path: "comments.userId", select: "userName" })
    .populate({ path: "activityLog.userId", select: "userName" })
    .populate({ path: "boardId", select: "title" });

  return res.status(201).json({
    success: true,
    msg: "Task created successfully",
    results: { task: populatedTask },
  });
};

export const updateTask = async (req, res, next) => {
  const { taskId } = req.params;
  const { title, description, status, priority, listId, assignToEmails, deadline } = req.body;

  const task = await Task.findById(taskId);
  if (!task) return next(new Error("Task not found", { cause: 404 }));

  const list = await List.findById(task.listId);
  const board = await Board.findById(list.boardId);
  
  const isMember = board.members.some(m => m.userId.toString() === req.user._id.toString());
  const isAdmin = board.members.some(m => m.userId.toString() === req.user._id.toString() && m.role === "admin");
  const isOwner = board.createdBy.toString() === req.user._id.toString();
  const isAssignee = task.assignTo.some(id => id.toString() === req.user._id.toString());
  const isCreator = task.userId.toString() === req.user._id.toString();

  if (!isMember && !isOwner && !isAssignee) {
      return next(new Error("Not authorized to access this task", { cause: 403 }));
  }

  // RBAC Privileges
  const canEditAll = isOwner || isAdmin || isCreator;
  const canEditStatus = canEditAll || isAssignee;

  // Track Updates
  let updatedFields = [];

  // Admin/Creator Level Changes
  if (canEditAll) {
      if (title) { task.title = title; updatedFields.push("Title"); }
      if (description) { task.description = description; updatedFields.push("Description"); }
      if (priority) { task.priority = priority; updatedFields.push("Priority"); }
      if (listId) { 
          // Update boardId if listId changes
          const newList = await List.findById(listId);
          if (newList) {
            task.listId = listId; 
            task.boardId = newList.boardId;
            updatedFields.push("List Moved"); 
          }
      }
      if (deadline) { task.deadline = deadline; updatedFields.push("Deadline"); }

      // AssignTo
      if (assignToEmails) {
          const users = await User.find({ email: { $in: assignToEmails } });
          task.assignTo = users.map(u => u._id);
          updatedFields.push("Assignees");

          // Keep Auto-Provisioning for API backward compatibility, but in UI we will use explicit members
          let boardUpdated = false;
          for (const userId of task.assignTo) {
              const isUserMember = board.members.some(m => m.userId.toString() === userId.toString());
              if (!isUserMember) {
                  board.members.push({ userId, role: "member" });
                  boardUpdated = true;
              }
          }
          if (boardUpdated) await board.save();
      }
  }

  // Assignee Level Changes
  if (canEditStatus && status) { 
      task.status = status; 
      updatedFields.push("Status"); 
  }

  // Only save if things changed
  if (updatedFields.length > 0) {
      task.activityLog.push({ 
          action: `Updated: ${updatedFields.join(", ")}`, 
          userId: req.user._id 
      });
      await task.save();

      // Notify users (Owner + assignees)
      const usersToNotify = [...task.assignTo, task.userId];
      await notifyUsers(usersToNotify, `Task '${task.title}' was updated`, "task_updated", task._id, req.user._id);
  }

  // Fetch fully populated task
  const populatedTask = await Task.findById(task._id)
    .populate({ path: "userId", select: "userName email" })
    .populate({ path: "assignTo", select: "userName email" })
    .populate({ path: "comments.userId", select: "userName" })
    .populate({ path: "activityLog.userId", select: "userName" })
    .populate({ path: "boardId", select: "title" });

  return res.status(200).json({
    success: true,
    msg: `Task updated successfully`,
    results: { task: populatedTask },
  });
};

export const addComment = async (req, res, next) => {
    const { taskId } = req.params;
    const { text } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return next(new Error("Task not found", { cause: 404 }));

    task.comments.push({ text, userId: req.user._id });
    task.activityLog.push({ action: "Added a comment", userId: req.user._id });
    await task.save();

    // Fetch fully populated task
    const populatedTask = await Task.findById(task._id)
        .populate({ path: "userId", select: "userName email" })
        .populate({ path: "assignTo", select: "userName email" })
        .populate({ path: "comments.userId", select: "userName" })
        .populate({ path: "activityLog.userId", select: "userName" })
        .populate({ path: "boardId", select: "title" });

    return res.status(201).json({ success: true, msg: "Comment added", task: populatedTask });
};

export const deleteTask = async (req, res, next) => {
  const { taskId } = req.params;

  const task = await Task.findById(taskId);
  if (!task) return next(new Error("Task not found", { cause: 404 }));

  const list = await List.findById(task.listId);
  const board = await Board.findById(list.boardId);

  const isAdmin = board.members.some(m => m.userId.toString() === req.user._id.toString() && m.role === "admin");
  const isOwner = board.createdBy.toString() === req.user._id.toString();
  const isCreator = task.userId.toString() === req.user._id.toString();

  if (!isCreator && !isOwner && !isAdmin)
    return next(new Error("Only board admin or task creator can delete task", { cause: 403 }));

  await task.deleteOne();
  return res.status(200).json({ success: true, msg: "Task deleted successfully" });
};

// get all tasks inside a list OR tasks assigned to me depending on query
export const getTasks = async (req, res, next) => {
  const { listId, boardId } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100; // Increased limit for boards
  const skip = (page - 1) * limit;

  let query = {};
  if (listId) {
      query.listId = listId;
  } else if (boardId) {
      // Fetch all tasks for lists belonging to this board
      const lists = await List.find({ boardId });
      const listIds = lists.map(l => l._id);
      query.listId = { $in: listIds };
  } else {
      // My tasks
      query = { $or: [{ userId: req.user._id }, { assignTo: req.user._id }] };
  }

  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate({ path: "userId", select: "userName email" })
    .populate({ path: "assignTo", select: "userName email" })
    .populate({ path: "comments.userId", select: "userName" })
    .populate({ path: "activityLog.userId", select: "userName" })
    .populate({ path: "boardId", select: "title" })
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  });
};
