const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc   List users (used by the project member picker)
// @route  GET /api/users?search=
// @access Private
const getUsers = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim();
  const filter = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const users = await User.find(filter)
    .select('name email')
    .sort({ name: 1 })
    .limit(50)
    .lean();

  res.json({ success: true, count: users.length, data: users });
});

module.exports = { getUsers };
