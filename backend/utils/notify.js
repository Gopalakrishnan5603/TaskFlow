const Notification = require('../models/Notification');

const idOf = (value) => String(value?._id ?? value);

// Creates one notification per recipient, skipping the user who triggered it.
// Notification failures should never break the main task/project operation.
const notifyUsers = async (recipients, payload) => {
  const actorId = payload.actor ? idOf(payload.actor) : null;
  const unique = [
    ...new Set((recipients || []).filter(Boolean).map((recipient) => idOf(recipient))),
  ].filter((recipient) => recipient !== actorId);

  if (!unique.length) return [];

  try {
    return await Notification.insertMany(
      unique.map((recipient) => ({ ...payload, recipient }))
    );
  } catch (err) {
    console.error('Unable to create notifications:', err.message);
    return [];
  }
};

module.exports = { notifyUsers };
