import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { MovementType, Prisma } from '@prisma/client';

export interface StockMovementFilterParams {
  productId?: string;
  type?: MovementType;
  page?: number;
  limit?: number;
}

export class StockService {
  static async getMovements(params: StockMovementFilterParams) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.StockMovementWhereInput = {};

    if (params.productId) {
      where.productId = params.productId;
    }

    if (params.type) {
      where.type = params.type;
    }

    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: { id: true, name: true, sku: true, currentStock: true },
          },
          creator: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return {
      movements,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async createMovement(
    data: { productId: string; quantity: number; type: MovementType; reason: string },
    userId: string
  ) {
    return await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: data.productId },
      });

      if (!product) {
        throw new AppError('Product not found', 404, 'NOT_FOUND');
      }

      let newStock = product.currentStock;
      if (data.type === MovementType.IN) {
        newStock += data.quantity;
      } else if (data.type === MovementType.OUT) {
        if (product.currentStock < data.quantity) {
          throw new AppError(
            `Insufficient stock for product "${product.name}". Current stock: ${product.currentStock}, Requested: ${data.quantity}`,
            400,
            'INSUFFICIENT_STOCK'
          );
        }
        newStock -= data.quantity;
      }

      await tx.product.update({
        where: { id: data.productId },
        data: { currentStock: newStock },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: data.productId,
          quantity: data.quantity,
          type: data.type,
          reason: data.reason,
          createdBy: userId,
        },
        include: {
          product: true,
          creator: { select: { id: true, name: true, email: true } },
        },
      });

      return movement;
    });
  }
}
