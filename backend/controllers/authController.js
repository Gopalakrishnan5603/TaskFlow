const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const { isEmail, isStrongPassword } = require('../utils/validators');

const authResponse = (user, token) => ({
  success: true,
  data: { user, token },
});

// @desc   Register a new user
// @route  POST /api/auth/register
// @access Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }
  if (!isEmail(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }
  if (!isStrongPassword(password)) {
    res.status(400);
    throw new Error('Password must be at least 8 characters and include a number');
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  res.status(201).json(authResponse(user, generateToken(user._id)));
});

// @desc   Log in an existing user
// @route  POST /api/auth/login
// @access Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+password'
  );
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json(authResponse(user, generateToken(user._id)));
});

// @desc   Get the logged-in user
// @route  GET /api/auth/me
// @access Private
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

// @desc   Update the logged-in user's profile
// @route  PATCH /api/auth/me
// @access Private
const updateMe = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const updates = {};

  if (name !== undefined) {
    if (!String(name).trim()) {
      res.status(400);
      throw new Error('Name is required');
    }
    updates.name = String(name).trim();
  }

  if (email !== undefined) {
    const normalized = String(email).toLowerCase().trim();
    if (!isEmail(normalized)) {
      res.status(400);
      throw new Error('Please provide a valid email address');
    }
    const existing = await User.findOne({ email: normalized, _id: { $ne: req.user._id } });
    if (existing) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }
    updates.email = normalized;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, data: user });
});

// @desc   Change the logged-in user's password
// @route  PATCH /api/auth/password
// @access Private
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error('Current password and new password are required');
  }
  if (!isStrongPassword(newPassword)) {
    res.status(400);
    throw new Error('New password must be at least 8 characters and include a number');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }
  if (currentPassword === newPassword) {
    res.status(400);
    throw new Error('New password must be different from the current password');
  }

  user.password = newPassword;
  await user.save();

  res.json(authResponse(user, generateToken(user._id)));
});

// @desc   Request a password reset token
// @route  POST /api/auth/forgot-password
// @access Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400);
    throw new Error('Email is required');
  }

  const genericMessage =
    'If an account with that email exists, a reset link has been generated.';
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // Do not reveal whether the email exists.
  if (!user) {
    return res.json({ success: true, message: genericMessage });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  user.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  await user.save();

  const payload = { success: true, message: genericMessage };

  // Dev convenience: return the raw token so we can test without email.
  if (process.env.NODE_ENV !== 'production') {
    payload.data = {
      resetToken,
      resetUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`,
      expiresInMinutes: 30,
    };
  }

  res.json(payload);
});

// @desc   Reset password using a reset token
// @route  POST /api/auth/reset-password/:token
// @access Public
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!isStrongPassword(password)) {
    res.status(400);
    throw new Error('Password must be at least 8 characters and include a number');
  }

  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json(authResponse(user, generateToken(user._id)));
});

module.exports = {
  register,
  login,
  getMe,
  updateMe,
  updatePassword,
  forgotPassword,
  resetPassword,
};
