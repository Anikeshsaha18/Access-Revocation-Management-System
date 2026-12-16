const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  const configuredExpiry = process.env.JWT_EXPIRY || '86400000';
  const expiresIn = /^\d+$/.test(configuredExpiry)
    ? Number(configuredExpiry) / 1000
    : configuredExpiry;

  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn }
  );
};

module.exports = generateToken;