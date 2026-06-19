import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';

const router = Router();

// GET /api/explore/creators
router.get('/creators', async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', category, search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const whereCondition: Record<string, unknown> = { isCreator: true };
    if (search) {
      whereCondition.username = { contains: search as string, mode: 'insensitive' };
    }
    if (category) {
      whereCondition.creatorCategories = {
        some: { category: { name: category as string } },
      };
    }

    const creators = await prisma.user.findMany({
      where: whereCondition,
      select: {
        id: true, username: true, bio: true, profileImage: true, bannerImage: true,
        isVerified: true, subscriptionPrice: true, createdAt: true,
        _count: { select: { subscribers: { where: { status: 'active' } } } },
        creatorCategories: { include: { category: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit as string),
    });

    const total = await prisma.user.count({ where: whereCondition });
    res.json({ success: true, creators, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error) {
    console.error('Explore creators error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/explore/trending
router.get('/trending', async (_req: Request, res: Response): Promise<void> => {
  try {
    const creators = await prisma.user.findMany({
      where: { isCreator: true },
      select: {
        id: true, username: true, bio: true, profileImage: true, bannerImage: true,
        isVerified: true, subscriptionPrice: true, createdAt: true,
        _count: { select: { subscribers: { where: { status: 'active' } } } },
        creatorCategories: { include: { category: { select: { name: true } } } },
      },
      take: 10,
      orderBy: { subscribers: { _count: 'desc' } },
    });

    res.json({ success: true, creators });
  } catch (error) {
    console.error('Trending error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/explore/categories
router.get('/categories', async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { creators: true } } },
    });
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
