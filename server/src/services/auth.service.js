// server/src/services/auth.service.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const login = async (username, password) => {
  const cleanUsername =
    typeof username === 'string' ? username.trim().toLowerCase() : '';

  if (!cleanUsername || typeof password !== 'string' || !password) {
    throw new Error('Username and password are required');
  }

  const user = await prisma.user.findUnique({
    where: { username: cleanUsername },
  });

  if (!user || !user.isActive) {
    throw new Error('Invalid username or password');
  }

  const isMatch = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isMatch) {
    throw new Error('Invalid username or password');
  }

  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role,
      centerId: user.centerId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );

  const { passwordHash, ...userWithoutPassword } = user;

  return {
    token,
    user: userWithoutPassword,
  };
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) throw new Error('Current password is incorrect');

  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newPasswordHash },
  });

  return { message: 'Password updated successfully' };
};

module.exports = { login, changePassword };