import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';
import { adminOnly } from '../middleware/adminOnly';
import { createTipCheckout, stripe } from '../services/stripe';
import { createNotification } from '../services/notifications';

const router = Router();

// POST /api/tips/send
router.post('/send', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { creatorId, amount, message } = req.body;
    if (!creatorId || !amount || amount < 1) {
      res.status(400).json({ success: false, message: 'Creator ID and minimum $1 amount required' });
      return;
    }

    if (creatorId === req.user!.userId) {
      res.status(400).json({ success: false, message: 'You cannot tip yourself' });
      return;
    }

    const creator = await prisma.user.findUnique({ where: { id: creatorId } });
    if (!creator) {
      res.status(404).json({ success: false, message: 'Creator not found' });
      return;
    }

    const session = await createTipCheckout({
      amount: parseFloat(amount),
      creatorId,
      senderId: req.user!.userId,
      creatorUsername: creator.username,
      successUrl: `${process.env.CLIENT_URL}/creator/${creator.username}?tip_success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${process.env.CLIENT_URL}/creator/${creator.username}`,
    });

    // Mock Mode — create tip immediately since there's no Stripe checkout to go through
    if (!session.url.includes('stripe.com')) {
      // Use the mock session ID as stripePaymentId for dedup
      const mockSessionId = session.id;

      // Idempotency check: prevent double-creation
      const existingPayment = await prisma.payment.findFirst({
        where: { stripePaymentId: mockSessionId }
      });
      if (existingPayment) {
        res.json({ success: true, checkoutUrl: session.url, mock: true, message: 'Already processed' });
        return;
      }

      const tip = await prisma.tip.create({
        data: {
          senderId: req.user!.userId,
          creatorId,
          amount: parseFloat(amount),
          message: message || '',
        }
      });
      await prisma.payment.create({
        data: {
          userId: req.user!.userId,
          amount: parseFloat(amount),
          type: 'tip',
          stripePaymentId: mockSessionId,
          referenceId: tip.id,
          status: 'completed',
        }
      });

      // Send notification (was missing in mock mode before!)
      const sender = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: { username: true } });
      await createNotification({
        userId: creatorId,
        type: 'new_tip',
        referenceId: tip.id,
        message: `@${sender?.username} sent you a $${parseFloat(amount).toFixed(2)} tip!`,
      });

      res.json({ success: true, checkoutUrl: session.url, mock: true });
      return;
    }

    res.json({ success: true, checkoutUrl: session.url });
  } catch (error) {
    console.error('Send tip error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/tips/verify-session
router.post('/verify-session', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      res.json({ success: true, tipped: false });
      return;
    }

    // Skip verify for mock session IDs — tip was already created in /send
    if (sessionId.startsWith('mock_') || sessionId === '{CHECKOUT_SESSION_ID}') {
      res.json({ success: true, tipped: true, alreadyProcessed: true });
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (session.payment_status === 'paid' || session.status === 'complete') {
      const { creatorId, senderId, amount: amountStr } = session.metadata || {};
      const amount = parseFloat(amountStr || '0');

      if (creatorId && senderId && amount > 0) {
        // Idempotency check: prevent duplicate tips for the same Stripe session
        const existingPayment = await prisma.payment.findFirst({
          where: { stripePaymentId: session.id }
        });

        if (!existingPayment) {
          const tip = await prisma.tip.create({
            data: {
              senderId,
              creatorId,
              amount,
              message: (session.metadata as Record<string, string>)?.message || '',
            }
          });

          await prisma.payment.create({
            data: {
              userId: senderId,
              amount,
              type: 'tip',
              stripePaymentId: session.id,
              referenceId: tip.id,
              status: 'completed',
            }
          });

          const sender = await prisma.user.findUnique({ where: { id: senderId }, select: { username: true } });
          await createNotification({
            userId: creatorId,
            type: 'new_tip',
            referenceId: tip.id,
            message: `@${sender?.username} sent you a $${amount.toFixed(2)} tip!`,
          });
        }
        res.json({ success: true, tipped: true });
        return;
      }
    }
    res.json({ success: true, tipped: false });
  } catch (error) {
    console.error('Verify tip session error:', error);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

// GET /api/tips/creator-earnings
router.get('/creator-earnings', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const tips = await prisma.tip.findMany({
      where: { creatorId: req.user!.userId },
      include: { sender: { select: { id: true, username: true, profileImage: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const totalEarnings = tips.reduce((sum, tip) => sum + tip.amount, 0);
    res.json({ success: true, tips, totalEarnings });
  } catch (error) {
    console.error('Creator earnings error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/tips/cleanup-duplicates — Remove duplicate tips (admin or authenticated)
router.post('/cleanup-duplicates', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    // Find duplicate tips: same senderId, creatorId, amount, within 10 seconds of each other
    const allTips = await prisma.tip.findMany({
      orderBy: { createdAt: 'asc' },
    });

    const duplicateIds: string[] = [];
    for (let i = 0; i < allTips.length; i++) {
      for (let j = i + 1; j < allTips.length; j++) {
        const a = allTips[i];
        const b = allTips[j];
        if (
          a.senderId === b.senderId &&
          a.creatorId === b.creatorId &&
          a.amount === b.amount &&
          Math.abs(new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) < 10000 // within 10 seconds
        ) {
          duplicateIds.push(b.id); // Keep the first, mark the second as duplicate
        }
      }
    }

    if (duplicateIds.length === 0) {
      res.json({ success: true, message: 'No duplicates found', removed: 0 });
      return;
    }

    // Remove duplicate notifications that reference these tip IDs
    await prisma.notification.deleteMany({
      where: { referenceId: { in: duplicateIds }, type: 'new_tip' }
    });

    // Remove duplicate payments that reference these tip IDs
    await prisma.payment.deleteMany({
      where: { referenceId: { in: duplicateIds }, type: 'tip' }
    });

    // Remove the duplicate tips themselves
    await prisma.tip.deleteMany({
      where: { id: { in: duplicateIds } }
    });

    res.json({ success: true, message: `Removed ${duplicateIds.length} duplicate tips and related records`, removed: duplicateIds.length });
  } catch (error) {
    console.error('Cleanup duplicates error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
