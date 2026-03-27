import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signAccessToken } from '../utils/jwt.js';

export async function register({ name, email, password }) {
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await hashPassword(password);

  const user = await User.create({ name, email, passwordHash });

  const token = signAccessToken({ sub: user.id });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    },
    token,
  };
}

export async function login({ email, password }) {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signAccessToken({ sub: user.id });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    },
    token,
  };
}

export async function getMe(userId) {
  const user = await User.findById(userId).select('name email avatar createdAt');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
}

export async function updateProfile(userId, { name, email, avatar }) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (email && email !== user.email) {
    const existing = await User.findOne({ email });
    if (existing && existing.id !== user.id) {
      throw new ApiError(409, 'Email is already in use');
    }
    user.email = email;
  }

  if (name) {
    user.name = name;
  }

  if (typeof avatar !== 'undefined') {
    user.avatar = avatar || null;
  }

  await user.save();

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from current password');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  return { message: 'Password updated successfully' };
}


