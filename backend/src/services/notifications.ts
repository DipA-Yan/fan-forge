import { prisma } from '../prisma/client';

export const createNotification = async ({
  userId,
  type,
  referenceId,
  message,
}: {
  userId: string;
  type: string;
  referenceId?: string;
  message: string;
}) => {
  return prisma.notification.create({
    data: { userId, type, referenceId, message },
  });
};
