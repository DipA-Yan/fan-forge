import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { uploadPostMedia, deleteFromCloudinary } from '../services/cloudinary';
import { createNotification } from '../services/notifications';

function getSecureMediaUrl(mediaUrl: string | null, mediaType: string | null, isBlurred: boolean): string | null {
  if (!mediaUrl) return null;
  if (!isBlurred) return mediaUrl;
  
  if (mediaUrl.includes('res.cloudinary.com')) {
    // Apply heavy server-side blur
    let secureUrl = mediaUrl.replace('/upload/', '/upload/e_blur:2000/');
    if (mediaType === 'video') {
       // Convert video to blurred image thumbnail so it renders in <img> tag
       secureUrl = secureUrl.replace(/\.[^/.]+$/, ".jpg");
    }
    return secureUrl;
  }
  return mediaUrl;
}

const router = Router();

// POST /api/posts/create
router.post(
  '/create',
  authMiddleware,
  upload.single('media'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user?.isCreator) {
        res.status(403).json({ success: false, message: 'Creator account required' });
        return;
      }
      const { caption, visibility, price } = req.body;
      let mediaUrl: string | null = null;
      let mediaType: string = 'text';

      if (req.file) {
        const isVideo = req.file.mimetype.startsWith('video/');
        mediaType = isVideo ? 'video' : 'image';
        const result = await uploadPostMedia(req.file.buffer, mediaType);
        mediaUrl = result.secure_url;
      }

      if (!caption?.trim() && !mediaUrl) {
        res.status(400).json({ success: false, message: 'Post must contain text or media' });
        return;
      }

      const isLocked = visibility === 'subscribers' || visibility === 'paid';
      const post = await prisma.post.create({
        data: {
          creatorId: req.user.userId,
          caption,
          mediaUrl,
          mediaType,
          visibility: visibility || 'public',
          isLocked,
          price: visibility === 'paid' && price ? parseFloat(price) : null,
        },
        include: { creator: { select: { id: true, username: true, profileImage: true, isVerified: true } } },
      });
      res.status(201).json({ success: true, post });
    } catch (error) {
      console.error('Create post error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
);

// GET /api/posts/feed
router.get('/feed', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [purchases, subscriptions] = await Promise.all([
      req.user!.userId ? prisma.payment.findMany({ where: { userId: req.user!.userId, type: 'ppv', status: 'completed' } }) : [],
      prisma.subscription.findMany({ where: { subscriberId: req.user!.userId, status: 'active' }, select: { creatorId: true } })
    ]);
    
    const creatorIds = subscriptions.map((s) => s.creatorId);
    const purchasedPostIds = purchases.map((p: any) => p.referenceId);

    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { creatorId: { in: creatorIds } },
          { creatorId: req.user!.userId },
          { visibility: 'public' },
          { visibility: 'subscribers' },
          { visibility: 'paid' },
        ],
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        creator: { select: { id: true, username: true, profileImage: true, isVerified: true } },
        _count: { select: { likes: true } },
        likes: { where: { userId: req.user!.userId }, select: { id: true } },
      },
    });

    const processedPosts = posts.map((post) => {
      const isSubscribed = creatorIds.includes(post.creatorId);
      const isOwner = post.creatorId === req.user!.userId;
      const hasPurchased = purchasedPostIds.includes(post.id);
      
      const isBlurred = post.isLocked && !isOwner && (
        (post.visibility === 'subscribers' && !isSubscribed) ||
        (post.visibility === 'paid' && !hasPurchased)
      );

      return {
        ...post,
        mediaUrl: getSecureMediaUrl(post.mediaUrl, post.mediaType, isBlurred),
        isBlurred,
        isLiked: post.likes.length > 0,
        likes: undefined,
      };
    });

    const total = await prisma.post.count({ 
      where: { 
        OR: [
          { creatorId: { in: creatorIds } },
          { creatorId: req.user!.userId },
          { visibility: 'public' },
          { visibility: 'subscribers' },
          { visibility: 'paid' },
        ],
      } 
    });
    res.json({ success: true, posts: processedPosts, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Feed error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/posts/creator/:username
router.get('/creator/:username', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const authHeader = req.headers.authorization;
    let viewerId: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = await import('jsonwebtoken');
        const decoded = jwt.default.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'secret') as { userId: string };
        viewerId = decoded.userId;
      } catch {}
    }

    const creator = await prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } } });
    if (!creator) {
      res.status(404).json({ success: false, message: 'Creator not found' });
      return;
    }

    let isSubscribed = false;
    let purchasedPostIds: string[] = [];
    if (viewerId) {
      const [sub, purchases] = await Promise.all([
        prisma.subscription.findFirst({
          where: { subscriberId: viewerId, creatorId: creator.id, status: 'active' },
        }),
        prisma.payment.findMany({
          where: { userId: viewerId, type: 'ppv', status: 'completed' },
          select: { referenceId: true }
        })
      ]);
      isSubscribed = !!sub;
      purchasedPostIds = purchases.map((p) => p.referenceId as string).filter(Boolean);
    }

    const posts = await prisma.post.findMany({
      where: { creatorId: creator.id },
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { id: true, username: true, profileImage: true, isVerified: true } },
        _count: { select: { likes: true } },
        likes: viewerId ? { where: { userId: viewerId }, select: { id: true } } : false,
      },
    });

    const processedPosts = posts.map((post) => {
      const isOwner = viewerId === creator.id;
      const hasPurchased = purchasedPostIds.includes(post.id);
      const isBlurred = post.isLocked && !isOwner && (
        (post.visibility === 'subscribers' && !isSubscribed) ||
        (post.visibility === 'paid' && !hasPurchased)
      );
      return {
        ...post,
        mediaUrl: getSecureMediaUrl(post.mediaUrl, post.mediaType, isBlurred),
        isBlurred,
        isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
        likes: undefined,
      };
    });

    // Build recentActivity for the Activity tab on creator profile
    let recentActivity: any[] | null = null;
    if (creator.isActivityPublic || viewerId === creator.id) {
      const [recentTips, recentLikes, recentSubs] = await Promise.all([
        prisma.tip.findMany({
          where: { creatorId: creator.id },
          include: { sender: { select: { username: true, profileImage: true } } },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.like.findMany({
          where: { post: { creatorId: creator.id } },
          include: { user: { select: { username: true, profileImage: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        }),
        prisma.subscription.findMany({
          where: { creatorId: creator.id, status: 'active' },
          include: { subscriber: { select: { username: true, profileImage: true } } },
          orderBy: { startDate: 'desc' },
        }),
      ]);

      recentActivity = [
        ...recentTips.map(t => ({
          type: 'tip' as const,
          id: t.id,
          user: { username: t.sender.username, profileImage: t.sender.profileImage },
          amount: t.amount,
          message: t.message || undefined,
          createdAt: t.createdAt.toISOString(),
          postId: t.postId || undefined,
        })),
        ...recentLikes.map(l => ({
          type: 'like' as const,
          id: l.id,
          user: { username: l.user.username, profileImage: l.user.profileImage },
          createdAt: l.createdAt.toISOString(),
        })),
        ...recentSubs.map(s => ({
          type: 'subscription' as const,
          id: s.id,
          user: { username: s.subscriber.username, profileImage: s.subscriber.profileImage },
          createdAt: s.startDate.toISOString(),
        })),
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({ success: true, posts: processedPosts, isSubscribed, recentActivity });
  } catch (error) {
    console.error('Creator posts error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/posts/:postId
router.get('/:postId', async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.postId },
      include: {
        creator: { select: { id: true, username: true, profileImage: true, isVerified: true } },
        _count: { select: { likes: true } },
      },
    });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }
    let viewerId: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = await import('jsonwebtoken');
        const decoded = jwt.default.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'secret') as { userId: string };
        viewerId = decoded.userId;
      } catch {}
    }

    let isSubscribed = false;
    let hasPurchased = false;
    if (viewerId) {
      const [sub, purchases] = await Promise.all([
        prisma.subscription.findFirst({
          where: { subscriberId: viewerId, creatorId: post.creatorId, status: 'active' },
        }),
        prisma.payment.findFirst({
          where: { userId: viewerId, type: 'ppv', status: 'completed', referenceId: post.id }
        })
      ]);
      isSubscribed = !!sub;
      hasPurchased = !!purchases;
    }

    const isOwner = viewerId === post.creatorId;
    const isBlurred = post.isLocked && !isOwner && (
      (post.visibility === 'subscribers' && !isSubscribed) ||
      (post.visibility === 'paid' && !hasPurchased)
    );

    const processedPost = {
      ...post,
      mediaUrl: getSecureMediaUrl(post.mediaUrl, post.mediaType, isBlurred),
      isBlurred,
    };

    res.json({ success: true, post: processedPost });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// DELETE /api/posts/:postId
router.delete('/:postId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.postId } });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }
    if (post.creatorId !== req.user!.userId && !req.user!.isAdmin) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }
    // Delete media from Cloudinary before removing from DB
    if (post.mediaUrl && post.mediaUrl.includes('res.cloudinary.com')) {
      await deleteFromCloudinary(post.mediaUrl, post.mediaType === 'video' ? 'video' : 'image');
    }
    await prisma.post.delete({ where: { id: req.params.postId } });
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/posts/:postId/like
router.post('/:postId/like', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const userId = req.user!.userId;

    const existing = await prisma.like.findUnique({ where: { userId_postId: { userId, postId } } });
    if (existing) {
      await prisma.like.delete({ where: { userId_postId: { userId, postId } } });
      const post = await prisma.post.findUnique({ where: { id: postId } });
      if (post && post.creatorId !== userId) {
        // Remove the existing like notification if it exists
        await prisma.notification.deleteMany({
          where: {
            userId: post.creatorId,
            type: 'new_like',
            referenceId: postId,
            message: { contains: `@${req.user!.username}` }
          }
        });
      }
      res.json({ success: true, liked: false });
    } else {
      await prisma.like.create({ data: { userId, postId } });
      const post = await prisma.post.findUnique({ where: { id: postId } });
      if (post && post.creatorId !== userId) {
        await createNotification({
          userId: post.creatorId,
          type: 'new_like',
          referenceId: postId,
          message: `@${req.user!.username} liked your pic`,
        });
      }
      res.json({ success: true, liked: true });
    }
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/posts/:postId/buy
router.post('/:postId/buy', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const post = await prisma.post.findUnique({ where: { id: postId }, include: { creator: true } });
    
    if (!post || post.visibility !== 'paid') {
      res.status(400).json({ success: false, message: 'Invalid post for purchase' });
      return;
    }

    const { createPPVCheckout } = await import('../services/stripe');
    const origin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:3000';
    const { url } = await createPPVCheckout({
      amount: post.price || 0,
      creatorId: post.creatorId,
      senderId: req.user!.userId,
      creatorUsername: (post.creator as any).username,
      postId: post.id,
      successUrl: `${origin}/creator/${(post.creator as any).username}?ppv_success=true&postId=${postId}&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/creator/${(post.creator as any).username}`,
    });

    res.json({ success: true, checkoutUrl: url });
  } catch (error) {
    console.error('Buy post error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});


// POST /api/posts/:postId/confirm-buy
router.post('/:postId/confirm-buy', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const { paymentIntentId } = req.body;
    
    const post = await prisma.post.findUnique({ where: { id: postId }, include: { creator: true } });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    // --- Atomic upsert: if Payment already exists for this user+post, do nothing (noop) ---
    // This is race-condition-proof: even two simultaneous requests will only create one record
    const payment = await prisma.payment.upsert({
      where: {
        unique_payment_reference: {
          userId: req.user!.userId,
          type: 'ppv',
          referenceId: postId,
        },
      },
      update: {}, // Already exists — do nothing, no update
      create: {
        userId: req.user!.userId,
        amount: post.price || 0,
        type: 'ppv',
        referenceId: postId,
        stripePaymentId: paymentIntentId,
        status: 'completed',
      },
    });

    // Check if this was already owned (updatedAt === createdAt means no update happened,
    // but simplest check is whether createdAt is very recent)
    const isNewPurchase = (Date.now() - new Date(payment.createdAt).getTime()) < 5000;

    if (isNewPurchase) {
      // Only create Tip and notify on NEW purchases (not duplicate calls)
      // Atomic upsert for Tip too — (senderId, postId) is unique
      await prisma.tip.upsert({
        where: {
          unique_ppv_tip: {
            senderId: req.user!.userId,
            postId: post.id,
          },
        },
        update: {}, // Already exists — do nothing
        create: {
          senderId: req.user!.userId,
          creatorId: post.creatorId,
          amount: post.price || 0,
          message: `Purchased premium post: "${post.caption?.substring(0, 50) || 'Untitled'}"`,
          postId: post.id,
        },
      });

      await createNotification({
        userId: post.creatorId,
        type: 'new_tip',
        referenceId: post.id,
        message: `@${req.user!.username} purchased your premium post for $${(post.price || 0).toFixed(2)}!`,
      });

      res.json({ success: true, message: 'Post unlocked successfully', alreadyOwned: false });
    } else {
      // Payment already existed — silent noop, no duplicates
      res.json({ success: true, message: 'Already purchased', alreadyOwned: true });
    }
  } catch (error) {
    console.error('Confirm buy error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
