import { Notification } from "../../../DB/models/notification.model.js";

export const getMyNotifications = async (req, res, next) => {
    const notifications = await Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50); // Get last 50 notifications

    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    return res.status(200).json({
        success: true,
        unreadCount,
        results: { notifications }
    });
};

export const markAsRead = async (req, res, next) => {
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        { isRead: true },
        { new: true }
    );

    if (!notification) return next(new Error("Notification not found", { cause: 404 }));

    return res.status(200).json({
        success: true,
        msg: "Marked as read",
        results: { notification }
    });
};

export const markAllAsRead = async (req, res, next) => {
    await Notification.updateMany(
        { userId: req.user._id, isRead: false },
        { isRead: true }
    );

    return res.status(200).json({
        success: true,
        msg: "All notifications marked as read"
    });
};
