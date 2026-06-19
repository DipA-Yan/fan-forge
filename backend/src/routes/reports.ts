import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Shared handler for creating a report
async function createReport(req: Request, res: Response): Promise<void> {
  try {
    const { targetType, targetId, reason } = req.body;
    if (!targetType || !targetId || !reason) {
      res.status(400).json({ success: false, message: 'Target type, ID, and reason are required' });
      return;
    }

    if (targetType === 'user' && targetId === req.user!.userId) {
      res.status(400).json({ success: false, message: 'You cannot report yourself' });
      return;
    }

    if (targetType === 'post') {
      const post = await prisma.post.findUnique({ where: { id: targetId } });
      if (post && post.creatorId === req.user!.userId) {
        res.status(400).json({ success: false, message: 'You cannot report your own post' });
        return;
      }
    }

    const report = await prisma.report.create({
      data: { reporterId: req.user!.userId, targetType, targetId, reason },
    });
    res.status(201).json({ success: true, report });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// POST /api/reports  (used by frontend)
router.post('/', authMiddleware, createReport);

// POST /api/reports/create  (legacy)
router.post('/create', authMiddleware, createReport);

export default router;
