import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';
import { adminOnly } from '../middleware/adminOnly';

const router = Router();

// GET /api/admin/users
router.get('/users', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const users = await prisma.user.findMany({
      select: {
        id: true, username: true, email: true, isCreator: true, isAdmin: true,
        isVerified: true, createdAt: true, profileImage: true,
        _count: { select: { subscribers: true, posts: true, reports: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit as string),
    });
    
    // Fetch reports received count for these users
    const userIds = users.map(u => u.id);
    const reportsAgainstUsers = await prisma.report.groupBy({
      by: ['targetId'],
      where: { targetType: 'user', targetId: { in: userIds } },
      _count: true,
    });
    const reportCountMap = new Map(reportsAgainstUsers.map(r => [r.targetId, r._count]));

    const enrichedUsers = users.map(u => ({
      ...u,
      reportsReceived: reportCountMap.get(u.id) || 0,
      reportsMade: u._count.reports,
    }));

    const total = await prisma.user.count();
    res.json({ success: true, users: enrichedUsers, total, page: parseInt(page as string) });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/admin/posts
router.get('/posts', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const posts = await prisma.post.findMany({
      include: { creator: { select: { id: true, username: true, profileImage: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit as string),
    });
    const total = await prisma.post.count();
    res.json({ success: true, posts, total, page: parseInt(page as string) });
  } catch (error) {
    console.error('Admin posts error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/admin/reports
router.get('/reports', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const reports = await prisma.report.findMany({
      include: { reporter: { select: { id: true, username: true, profileImage: true } } },
      orderBy: { createdAt: 'desc' },
    });

    // Batch fetch all targets instead of N+1 queries
    const userTargetIds = reports.filter(r => r.targetType === 'user').map(r => r.targetId);
    const postTargetIds = reports.filter(r => r.targetType === 'post').map(r => r.targetId);

    const [targetUsers, targetPosts] = await Promise.all([
      userTargetIds.length > 0
        ? prisma.user.findMany({ where: { id: { in: userTargetIds } }, select: { id: true, username: true, profileImage: true, isCreator: true } })
        : [],
      postTargetIds.length > 0
        ? prisma.post.findMany({ where: { id: { in: postTargetIds } }, include: { creator: { select: { username: true, profileImage: true } } } })
        : [],
    ]);

    const userMap = new Map(targetUsers.map((u: { id: string; username: string; profileImage?: string | null; isCreator: boolean }) => [u.id, u]));
    const postMap = new Map(targetPosts.map((p: { id: string; creator: { username: string; profileImage?: string | null } }) => [p.id, p]));

    const enrichedReports = reports.map((report) => {
      let targetInfo = null;
      if (report.targetType === 'user') {
        const u = userMap.get(report.targetId) as { id: string; username: string; profileImage?: string | null; isCreator: boolean } | undefined;
        targetInfo = u ? { username: u.username, profileImage: u.profileImage, isCreator: u.isCreator } : null;
      } else if (report.targetType === 'post') {
        const p = postMap.get(report.targetId) as { id: string; creator: { username: string; profileImage?: string | null } } | undefined;
        targetInfo = p ? { postId: p.id, username: p.creator.username, profileImage: p.creator.profileImage, isCreator: true } : null;
      }
      return { ...report, targetInfo };
    });

    res.json({ success: true, reports: enrichedReports });
  } catch (error) {
    console.error('Admin reports error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// DELETE /api/admin/delete-post/:postId
router.delete('/delete-post/:postId', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.post.delete({ where: { id: req.params.postId } });
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    console.error('Admin delete post error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PUT /api/admin/reports/:reportId
router.put('/reports/:reportId', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const report = await prisma.report.update({
      where: { id: req.params.reportId },
      data: { status },
    });
    res.json({ success: true, report });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/admin/stats
router.get('/stats', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const [totalUsers, totalCreators, totalPosts, totalSubscriptions] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isCreator: true } }),
      prisma.post.count(),
      prisma.subscription.count({ where: { status: 'active' } })
    ]);

    const totalFans = totalUsers - totalCreators;
    res.json({
      success: true,
      stats: {
        totalUsers, totalCreators, totalFans, totalPosts, totalSubscriptions
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
