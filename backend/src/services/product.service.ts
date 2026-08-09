import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { Prisma } from '@prisma/client';

export interface ProductFilterParams {
  search?: string;
  category?: string;
  lowStockOnly?: boolean;
  page?: number;
  limit?: number;
}

export class ProductService {
  static async getProducts(params: ProductFilterParams) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (params.search) {
      const search = params.search.trim();
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (params.category) {
      where.category = { equals: params.category, mode: 'insensitive' };
    }

    // Database-agnostic low stock filter: currentStock <= minimumStock
    if (params.lowStockOnly) {
      const allProducts = await prisma.product.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
      });
      const lowStockProducts = allProducts.filter((p) => p.currentStock <= p.minimumStock);
      const total = lowStockProducts.length;
      const paginated = lowStockProducts.slice(skip, skip + limit);

      return {
        products: paginated,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        stockMovements: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            creator: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404, 'NOT_FOUND');
    }

    return product;
  }

  static async createProduct(data: any) {
    // Check unique SKU
    const existing = await prisma.product.findUnique({ where: { sku: data.sku.toUpperCase().trim() } });
    if (existing) {
      throw new AppError(`Product with SKU "${data.sku}" already exists`, 409, 'DUPLICATE_SKU');
    }

    return prisma.product.create({
      data: {
        ...data,
        sku: data.sku.toUpperCase().trim(),
      },
    });
  }

  static async updateProduct(id: string, data: any) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Product not found', 404, 'NOT_FOUND');
    }

    if (data.sku && data.sku.toUpperCase().trim() !== existing.sku) {
      const duplicateSku = await prisma.product.findUnique({
        where: { sku: data.sku.toUpperCase().trim() },
      });
      if (duplicateSku) {
        throw new AppError(`Product with SKU "${data.sku}" already exists`, 409, 'DUPLICATE_SKU');
      }
    }

    return prisma.product.update({
      where: { id },
      data: {
        ...data,
        sku: data.sku ? data.sku.toUpperCase().trim() : undefined,
      },
    });
  }

  static async getLowStockProducts() {
    // Return all low stock products for prominent dashboard display
    const products = await prisma.product.findMany({
      orderBy: { currentStock: 'asc' },
    });
    return products.filter((p) => p.currentStock <= p.minimumStock);
  }
}
