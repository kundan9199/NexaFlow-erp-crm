import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { ChallanStatus, MovementType, Prisma } from '@prisma/client';

export interface ChallanFilterParams {
  search?: string;
  status?: ChallanStatus;
  customerId?: string;
  page?: number;
  limit?: number;
}

export interface CreateChallanInput {
  customerId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export class ChallanService {
  private static async generateChallanNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `CH-${year}-`;

    const latestChallan = await prisma.challan.findFirst({
      where: {
        challanNumber: {
          startsWith: prefix,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!latestChallan) {
      return `${prefix}0001`;
    }

    const currentSeqStr = latestChallan.challanNumber.split('-')[2];
    const currentSeq = parseInt(currentSeqStr, 10);
    const nextSeq = isNaN(currentSeq) ? 1 : currentSeq + 1;
    return `${prefix}${nextSeq.toString().padStart(4, '0')}`;
  }

  static async getChallans(params: ChallanFilterParams) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ChallanWhereInput = {};

    if (params.status) {
      where.status = params.status;
    }

    if (params.customerId) {
      where.customerId = params.customerId;
    }

    if (params.search) {
      const search = params.search.trim();
      where.OR = [
        { challanNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { businessName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [challans, total] = await Promise.all([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: { id: true, name: true, businessName: true, mobile: true, email: true },
          },
          creator: {
            select: { id: true, name: true, email: true },
          },
          items: true,
        },
      }),
      prisma.challan.count({ where }),
    ]);

    return {
      challans,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getChallanById(id: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: {
          include: {
            product: { select: { id: true, sku: true, category: true, currentStock: true } },
          },
        },
      },
    });

    if (!challan) {
      throw new AppError('Challan not found', 404, 'NOT_FOUND');
    }

    return challan;
  }

  static async createChallan(data: CreateChallanInput, userId: string) {
    // 1. Check customer exists
    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) {
      throw new AppError('Customer not found', 404, 'NOT_FOUND');
    }

    // 2. Fetch products for snapshot information
    const productIds = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new AppError('One or more products specified were not found', 400, 'INVALID_PRODUCTS');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalQuantity = 0;

    // Prepare snapshots
    const challanItemsData = data.items.map((item) => {
      const p = productMap.get(item.productId)!;
      totalQuantity += item.quantity;
      return {
        productId: p.id,
        productNameSnapshot: p.name,
        skuSnapshot: p.sku,
        priceSnapshot: p.unitPrice,
        quantity: item.quantity,
      };
    });

    const challanNumber = await this.generateChallanNumber();

    return prisma.challan.create({
      data: {
        challanNumber,
        customerId: data.customerId,
        totalQuantity,
        status: ChallanStatus.DRAFT,
        createdBy: userId,
        items: {
          create: challanItemsData,
        },
      },
      include: {
        customer: true,
        items: true,
        creator: { select: { id: true, name: true, email: true } },
      },
    });
  }

  static async confirmChallan(id: string, userId: string) {
    return await prisma.$transaction(async (tx) => {
      // 1. Fetch challan with items
      const challan = await tx.challan.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!challan) {
        throw new AppError('Challan not found', 404, 'NOT_FOUND');
      }

      if (challan.status === ChallanStatus.CONFIRMED) {
        throw new AppError('Challan is already confirmed', 400, 'ALREADY_CONFIRMED');
      }

      if (challan.status === ChallanStatus.CANCELLED) {
        throw new AppError('Cannot confirm a cancelled challan', 400, 'CHALLAN_CANCELLED');
      }

      // 2. Fetch current stock for all items
      const productIds = challan.items.map((item) => item.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });

      const productMap = new Map(products.map((p) => [p.id, p]));

      // 3. Validate stock for EVERY product
      for (const item of challan.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new AppError(
            `Product ID "${item.productId}" no longer exists`,
            400,
            'PRODUCT_NOT_FOUND'
          );
        }

        if (product.currentStock < item.quantity) {
          throw new AppError(
            `Insufficient stock for product "${item.productNameSnapshot}" (SKU: ${item.skuSnapshot}). Available: ${product.currentStock}, Requested: ${item.quantity}`,
            409,
            'INSUFFICIENT_STOCK'
          );
        }
      }

      // 4. Sufficient stock exists for ALL: decrease stock & create OUT stock movement
      for (const item of challan.items) {
        const product = productMap.get(item.productId)!;
        const newStock = product.currentStock - item.quantity;

        // Update product stock
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: newStock },
        });

        // Create OUT stock movement
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            type: MovementType.OUT,
            reason: `Sales Challan ${challan.challanNumber}`,
            createdBy: userId,
          },
        });
      }

      // 5. Change challan status to CONFIRMED
      const updatedChallan = await tx.challan.update({
        where: { id },
        data: { status: ChallanStatus.CONFIRMED },
        include: {
          customer: true,
          items: true,
          creator: { select: { id: true, name: true, email: true } },
        },
      });

      return updatedChallan;
    });
  }

  static async cancelChallan(id: string) {
    const challan = await prisma.challan.findUnique({ where: { id } });
    if (!challan) {
      throw new AppError('Challan not found', 404, 'NOT_FOUND');
    }

    if (challan.status === ChallanStatus.CONFIRMED) {
      throw new AppError('Cannot cancel a confirmed challan', 400, 'CANNOT_CANCEL_CONFIRMED');
    }

    return prisma.challan.update({
      where: { id },
      data: { status: ChallanStatus.CANCELLED },
      include: { customer: true, items: true },
    });
  }
}
