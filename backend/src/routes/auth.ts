import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();

const generateToken = (payload: {
  userId: string;
  username: string;
  isCreator: boolean;
  isAdmin: boolean;
}): string => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);
};

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, isCreator } = req.body;
    if (!username || !email || !password) {
      res.status(400).json({ success: false, message: 'All fields are required' });
      return;
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'Email or username already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, email, password: hashedPassword, isCreator: !!isCreator },
    });

    const token = generateToken({
      userId: user.id,
      username: user.username,
      isCreator: user.isCreator,
      isAdmin: user.isAdmin,
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({ success: true, token, user: userWithoutPassword });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ success: false, message: 'You are not registered yet. Please sign up.' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.status(401).json({ success: false, message: 'Password incorrect.' });
      return;
    }

    const token = generateToken({
      userId: user.id,
      username: user.username,
      isCreator: user.isCreator,
      isAdmin: user.isAdmin,
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { adminId, adminPass } = req.body;
    if (adminId === (process.env.ADMIN_ID || 'fanforge_admin') && adminPass === (process.env.ADMIN_PASSWORD || 'Admin@FanForge2025')) {
      const token = generateToken({
        userId: 'admin-system',
        username: 'fanforge_admin',
        isCreator: false,
        isAdmin: true,
      });
      res.json({ success: true, token, user: { id: 'admin-system', username: 'fanforge_admin', isAdmin: true } });
    } else {
      res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req: Request, res: Response): void => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, username: true, email: true, bio: true, profileImage: true,
        bannerImage: true, isCreator: true, isAdmin: true, isVerified: true,
        subscriptionPrice: true, isActivityPublic: true, stripeCustomerId: true,
        stripeAccountId: true, createdAt: true,
        _count: { select: { subscribers: true, posts: true } },
        creatorCategories: {
          select: {
            categoryId: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});


export default router;
