import jwt from 'jsonwebtoken'
import { prisma } from '../config/db.js'

const verifyToken = (req, res) => {
  const token = req.cookies.jwt;
  if (!token) return { error: { status: 401, message: 'Unauthorized - No token provided' } };

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id) return { error: { status: 401, message: 'Invalid Token' } };
    return { decoded };
  } catch (err) {
    return { error: { status: 401, message: 'Unauthorized - Invalid token' } };
  }
};

const findById = async (model, id) => {
  if (model === 'admin') return prisma.admin.findUnique({ where: { id }, select: { id: true, username: true } });
  if (model === 'user') return prisma.user.findUnique({ where: { id }, select: { id: true, username: true } });
  return null;
};

export const protectRoutes = async (req, res, next) => {
  const { decoded, error } = verifyToken(req, res);
  if (error) return res.status(error.status).json({ message: error.message });

  const admin = await findById('admin', decoded.id);
  if (!admin) return res.status(401).json({ message: 'Admin not found' });

  req.userId = admin.id;
  req.user = { ...admin, role: 'admin' };
  return next();
};

export const protectUserRoutes = async (req, res, next) => {
  const { decoded, error } = verifyToken(req, res);
  if (error) return res.status(error.status).json({ message: error.message });

  const user = await findById('user', decoded.id);
  if (!user) return res.status(401).json({ message: 'User not found' });

  req.userId = user.id;
  req.user = { ...user, role: 'user' };
  return next();
};

export const protectAdminOrUser = async (req, res, next) => {
  const { decoded, error } = verifyToken(req, res);
  if (error) return res.status(error.status).json({ message: error.message });

  const admin = await findById('admin', decoded.id);
  if (admin) {
    req.userId = admin.id;
    req.user = { ...admin, role: 'admin' };
    return next();
  }

  const user = await findById('user', decoded.id);
  if (user) {
    req.userId = user.id;
    req.user = { ...user, role: 'user' };
    return next();
  }

  return res.status(401).json({ message: 'User or admin not found' });
};