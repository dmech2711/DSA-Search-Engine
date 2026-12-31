import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token missing, please login.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { UID: decoded.UID },
      select: { UID: true, Email: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Please login again.' });
    }

    req.user = user;//{ UID: user.UID, Email: user.Email };
    next();
  } catch (err) {
    console.log(err);
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
};