import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET /api/dashboard/stats
router.get('/stats', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const creatorId = req.user!.userId;
    const [totalSubscribers, totalPosts, allTips, currentMonthStart] = await Promise.all([
      prisma.subscription.count({ where: { creatorId, status: 'active' } }),
      prisma.post.count({ where: { creatorId } }),
      prisma.tip.findMany({ where: { creatorId } }),
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ]);

    const tipsReceived = allTips.reduce((sum, t) => sum + t.amount, 0);
    const currentMonthSubs = await prisma.subscription.count({
      where: { creatorId, status: 'active', startDate: { gte: currentMonthStart } },
    });
    const monthlyEarnings = currentMonthSubs * (
      (await prisma.user.findUnique({ where: { id: creatorId }, select: { subscriptionPrice: true } }))?.subscriptionPrice || 0
    );

    res.json({ success: true, stats: { totalSubscribers, monthlyEarnings, tipsReceived, totalPosts } });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/dashboard/revenue
router.get('/revenue', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const creatorId = req.user!.userId;
    const creator = await prisma.user.findUnique({ where: { id: creatorId }, select: { subscriptionPrice: true } });
    const allSubscriptions = await prisma.subscription.findMany({ where: { creatorId } });
    const monthlyRevenue = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      // Get count of subscriptions that existed during this month
      // Rule: MUST have started before end of month
      // AND either active OR (cancelled, lasted >= 30 days, and cancelled after the end of month)
      const subCount = allSubscriptions.filter(sub => {
        if (sub.startDate > end) return false;
        if (sub.status === 'active') return true;
        if (sub.status === 'cancelled' && sub.endDate) {
          const durationDays = (sub.endDate.getTime() - sub.startDate.getTime()) / (1000 * 60 * 60 * 24);
          if (durationDays >= 30 && sub.endDate > end) {
            return true;
          }
        }
        return false;
      }).length;

      const tipAmount = await prisma.tip.aggregate({
        where: { creatorId, createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
      });

      const subRevenue = subCount * (creator?.subscriptionPrice || 0);
      const tipRevenue = tipAmount._sum.amount || 0;

      monthlyRevenue.push({
        month: start.toLocaleString('default', { month: 'short' }),
        year: start.getFullYear(),
        revenue: Math.round((subRevenue + tipRevenue) * 100) / 100,
        subscriptions: subRevenue,
        tips: tipRevenue,
      });
    }
    res.json({ success: true, revenue: monthlyRevenue });
  } catch (error) {
    console.error('Revenue error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/dashboard/subscriber-growth
router.get('/subscriber-growth', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const creatorId = req.user!.userId;
    const allSubscriptions = await prisma.subscription.findMany({ where: { creatorId } });
    const growth = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      // Same logic as revenue to maintain consistency
      const count = allSubscriptions.filter(sub => {
        if (sub.startDate > end) return false;
        if (sub.status === 'active') return true;
        if (sub.status === 'cancelled' && sub.endDate) {
          const durationDays = (sub.endDate.getTime() - sub.startDate.getTime()) / (1000 * 60 * 60 * 24);
          if (durationDays >= 30 && sub.endDate > end) {
            return true;
          }
        }
        return false;
      }).length;

      growth.push({
        month: start.toLocaleString('default', { month: 'short' }),
        year: start.getFullYear(),
        subscribers: count,
      });
    }
    res.json({ success: true, growth });
  } catch (error) {
    console.error('Subscriber growth error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});


// GET /api/dashboard/recent-subscribers
router.get('/recent-subscribers', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const creatorId = req.user!.userId;
    const subscribers = await prisma.subscription.findMany({
      where: { creatorId, status: 'active' },
      include: {
        subscriber: { select: { id: true, username: true, profileImage: true } },
      },
      orderBy: { startDate: 'desc' },
    });
    res.json({ success: true, subscribers });
  } catch (error) {
    console.error('Recent subscribers error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/dashboard/recent-tips
router.get('/recent-tips', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const creatorId = req.user!.userId;
    const tips = await prisma.tip.findMany({
      where: { creatorId },
      include: {
        sender: { select: { id: true, username: true, profileImage: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, tips });
  } catch (error) {
    console.error('Recent tips error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/dashboard/my-activity
router.get('/my-activity', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const [sentTips, activeSubscriptions, likedPosts, reportsFiled] = await Promise.all([
      prisma.tip.findMany({
        where: { senderId: userId },
        include: { creator: { select: { id: true, username: true, profileImage: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.subscription.findMany({
        where: { subscriberId: userId, status: 'active' },
        include: { creator: { select: { id: true, username: true, profileImage: true, subscriptionPrice: true } } },
        orderBy: { startDate: 'desc' },
      }),
      prisma.like.findMany({
        where: { userId },
        include: { post: { include: { creator: { select: { id: true, username: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.report.findMany({
        where: { reporterId: userId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const enrichedReportsFiled = await (async () => {
      const userTargetIds = reportsFiled.filter(r => r.targetType === 'user').map(r => r.targetId);
      const postTargetIds = reportsFiled.filter(r => r.targetType === 'post').map(r => r.targetId);
      const [targetUsers, targetPosts] = await Promise.all([
        userTargetIds.length > 0 ? prisma.user.findMany({ where: { id: { in: userTargetIds } }, select: { id: true, username: true } }) : [],
        postTargetIds.length > 0 ? prisma.post.findMany({ where: { id: { in: postTargetIds } }, include: { creator: { select: { username: true } } } }) : [],
      ]);
      const uMap = new Map(targetUsers.map((u: { id: string; username: string }) => [u.id, u]));
      const pMap = new Map(targetPosts.map((p: { id: string; creator: { username: string } }) => [p.id, p]));
      return reportsFiled.map(report => {
        let targetInfo = null;
        if (report.targetType === 'user') {
          const u = uMap.get(report.targetId) as { id: string; username: string } | undefined;
          targetInfo = u ? { username: u.username } : null;
        } else if (report.targetType === 'post') {
          const p = pMap.get(report.targetId) as { id: string; creator: { username: string } } | undefined;
          targetInfo = p ? { username: p.creator.username } : null;
        }
        return { ...report, targetInfo };
      });
    })();

    res.json({ success: true, activity: { sentTips, activeSubscriptions, likedPosts, reportsFiled: enrichedReportsFiled } });
  } catch (error) {
    console.error('My activity error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
