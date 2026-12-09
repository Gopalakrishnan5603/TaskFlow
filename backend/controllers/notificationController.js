const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const USER_PUBLIC_FIELDS = 'name email';
const PROJECT_PUBLIC_FIELDS = 'name status';
const TASK_PUBLIC_FIELDS = 'title status';

const populateNotification = (query) =>
  query
    .populate('actor', USER_PUBLIC_FIELDS)
    .populate('project', PROJECT_PUBLIC_FIELDS)
    .populate('task', TASK_PUBLIC_FIELDS);

const unreadCountFor = (userId) =>
  Notification.countDocuments({ recipient: userId, read: false });

// @desc   Get the signed-in user's notifications
// @route  GET /api/notifications?unread=true&limit=50
// @access Private
const getNotifications = asyncHandler(async (req, res) => {
  const filter = { recipient: req.user._id };

  if (req.query.unread === 'true' || req.query.unread === '1') {
    filter.read = false;
  }

  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 100)
    : 50;

  const [notifications, unreadCount] = await Promise.all([
    populateNotification(
      Notification.find(filter).sort({ createdAt: -1 }).limit(limit)
    ),
    unreadCountFor(req.user._id),
  ]);

  res.json({
    success: true,
    count: notifications.length,
    unreadCount,
    data: notifications,
  });
});

// @desc   Mark one notification as read
// @route  PATCH /api/notifications/:id/read
// @access Private
const markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid notification id');
  }

  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  if (!notification.read) {
    notification.read = true;
    notification.readAt = new Date();
    await notification.save();
  }

  const [populated, unreadCount] = await Promise.all([
    populateNotification(Notification.findById(notification._id)),
    unreadCountFor(req.user._id),
  ]);

  res.json({ success: true, unreadCount, data: populated });
});

// @desc   Mark every notification as read
// @route  PATCH /api/notifications/read-all
// @access Private
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, read: false },
    { $set: { read: true, readAt: new Date() } }
  );

  res.json({
    success: true,
    modifiedCount: result.modifiedCount ?? result.n ?? 0,
    unreadCount: 0,
  });
});

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
