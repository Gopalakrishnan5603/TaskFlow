const isEmail = (value) =>
  typeof value === 'string' && /^\S+@\S+\.\S+$/.test(value.trim());

// Matches the frontend rule: at least 8 characters and one number.
const isStrongPassword = (value) =>
  typeof value === 'string' && value.length >= 8 && /\d/.test(value);

module.exports = { isEmail, isStrongPassword };
