import { prisma } from '../config/prisma';
import { ChallanStatus } from '@prisma/client';

export class DashboardService {
  static async getDashboardStats() {
    const [
      totalCustomers,
      totalProducts,
      allProducts,
      draftChallansCount,
      confirmedChallansCount,
      recentChallans,
      recentStockMovements,
      upcomingFollowUps,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.product.count(),
      prisma.product.findMany({ select: { id: true, name: true, sku: true, currentStock: true, minimumStock: true, warehouseLocation: true } }),
      prisma.challan.count({ where: { status: ChallanStatus.DRAFT } }),
      prisma.challan.count({ where: { status: ChallanStatus.CONFIRMED } }),
      prisma.challan.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true, businessName: true } },
          creator: { select: { name: true } },
        },
      }),
      prisma.stockMovement.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, sku: true } },
          creator: { select: { name: true } },
        },
      }),
      prisma.customer.findMany({
        where: {
          followUpDate: { not: null },
        },
        orderBy: { followUpDate: 'asc' },
        take: 5,
      }),
    ]);

    const lowStockProducts = allProducts.filter((p) => p.currentStock <= p.minimumStock);

    return {
      stats: {
        totalCustomers,
        totalProducts,
        lowStockCount: lowStockProducts.length,
        draftChallansCount,
        confirmedChallansCount,
      },
      lowStockProducts: lowStockProducts.slice(0, 5),
      recentChallans,
      recentStockMovements,
      upcomingFollowUps,
    };
  }
}
