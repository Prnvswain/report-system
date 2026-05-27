import { prisma } from '../lib/prisma';

export const notificationService = {
  async list(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  async markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  },

  async create(userId: string, title: string, message: string, type?: string) {
    return prisma.notification.create({
      data: { userId, title, message, type },
    });
  },
};
