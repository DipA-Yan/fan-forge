import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { uploadProfileImage, uploadBannerImage, deleteFromCloudinary } from '../services/cloudinary';

const router = Router();

// PUT /api/users/update-profile
router.put(
  '/update-profile',
  authMiddleware,
  upload.fields([{ name: 'profileImage', maxCount: 1 }, { name: 'bannerImage', maxCount: 1 }]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const { bio, subscriptionPrice, categoryIds, isActivityPublic } = req.body;
      const updateData: Record<string, unknown> = {};

      if (isActivityPublic !== undefined) {
        updateData.isActivityPublic = isActivityPublic === 'true' || isActivityPublic === true;
      }

      if (bio !== undefined) updateData.bio = bio;

      if (subscriptionPrice !== undefined) {
        const currentUser = await prisma.user.findUnique({
          where: { id: req.user!.userId },
          select: { subscriptionPrice: true }
        });

        // If price is already set (> 0), block updates entirely
        if (currentUser?.subscriptionPrice && currentUser.subscriptionPrice > 0) {
          res.status(400).json({
            success: false,
            message: 'You can only set your subscription price once. It cannot be changed later.'
          });
          return;
        }
        updateData.subscriptionPrice = parseFloat(subscriptionPrice);
      }

      if (files?.profileImage?.[0]) {
        // Delete the old image from Cloudinary before replacing
        const oldUser = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: { profileImage: true } });
        if (oldUser?.profileImage && oldUser.profileImage.includes('res.cloudinary.com')) {
          await deleteFromCloudinary(oldUser.profileImage);
        }
        const result = await uploadProfileImage(files.profileImage[0].buffer);
        updateData.profileImage = result.secure_url;
      }
      if (files?.bannerImage?.[0]) {
        // Delete the old banner from Cloudinary before replacing
        const oldUser = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: { bannerImage: true } });
        if (oldUser?.bannerImage && oldUser.bannerImage.includes('res.cloudinary.com')) {
          await deleteFromCloudinary(oldUser.bannerImage);
        }
        const result = await uploadBannerImage(files.bannerImage[0].buffer);
        updateData.bannerImage = result.secure_url;
      }

      const user = await prisma.user.update({
        where: { id: req.user!.userId },
        data: updateData,
        select: {
          id: true, username: true, email: true, bio: true, profileImage: true,
          bannerImage: true, isCreator: true, isAdmin: true, isVerified: true, createdAt: true,
          subscriptionPrice: true, isActivityPublic: true,
        },
      });

      if (categoryIds) {
        let cats: string[] = [];
        try { cats = JSON.parse(categoryIds) } catch { cats = categoryIds }
        if (Array.isArray(cats)) {
          await prisma.creatorCategory.deleteMany({ where: { creatorId: user.id } });
          for (const categoryId of cats) {
            await prisma.creatorCategory.create({
              data: { creatorId: user.id, categoryId },
            });
          }
        }
      }

      res.json({ success: true, user });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
);



// GET /api/users/subscriptions
router.get('/subscriptions', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { subscriberId: req.user!.userId, status: 'active' },
      include: {
        creator: {
          select: {
            id: true, username: true, profileImage: true, bio: true,
            isVerified: true, subscriptionPrice: true,
          },
        },
      },
    });
    res.json({ success: true, subscriptions });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/users/notifications
router.get('/notifications', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user!.userId, isRead: false },
    });
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PUT /api/users/notifications/read-all - mark all as read
router.put('/notifications/read-all', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PUT /api/users/notifications/:id/read
router.put('/notifications/:id/read', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.notification.update({
      where: { id, userId: req.user!.userId },
      data: { isRead: true },
    });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark single notification read error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/users/:username - public profile
router.get('/:username', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const user = await prisma.user.findFirst({
      where: { username: { equals: username, mode: 'insensitive' } },
      select: {
        id: true, username: true, bio: true, profileImage: true, bannerImage: true,
        isCreator: true, isVerified: true, subscriptionPrice: true, isActivityPublic: true, createdAt: true,
        _count: { select: { subscribers: { where: { status: 'active' } }, posts: true } },
        creatorCategories: { include: { category: true } },
      },
    });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
