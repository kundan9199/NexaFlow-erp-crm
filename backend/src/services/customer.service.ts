import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { CustomerStatus, CustomerType, Prisma } from '@prisma/client';

export interface CustomerFilterParams {
  search?: string;
  status?: CustomerStatus;
  customerType?: CustomerType;
  page?: number;
  limit?: number;
}

export class CustomerService {
  static async getCustomers(params: CustomerFilterParams) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {};

    if (params.search) {
      const search = params.search.trim();
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search, mode: 'insensitive' } },
        { businessName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.customerType) {
      where.customerType = params.customerType;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getCustomerById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        challans: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            items: true,
          },
        },
      },
    });

    if (!customer) {
      throw new AppError('Customer not found', 404, 'NOT_FOUND');
    }

    return customer;
  }

  static async createCustomer(data: any) {
    return prisma.customer.create({
      data,
    });
  }

  static async updateCustomer(id: string, data: any) {
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Customer not found', 404, 'NOT_FOUND');
    }

    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  static async deleteCustomer(id: string) {
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Customer not found', 404, 'NOT_FOUND');
    }

    // Check if customer has challans
    const challanCount = await prisma.challan.count({ where: { customerId: id } });
    if (challanCount > 0) {
      throw new AppError('Cannot delete customer with existing challans', 400, 'HAS_DEPENDENCIES');
    }

    return prisma.customer.delete({ where: { id } });
  }

  static async addFollowUpNote(id: string, note: string, followUpDate?: Date | null) {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new AppError('Customer not found', 404, 'NOT_FOUND');
    }

    const updatedNotes = customer.notes
      ? `${customer.notes}\n[${new Date().toISOString().split('T')[0]}] ${note}`
      : `[${new Date().toISOString().split('T')[0]}] ${note}`;

    return prisma.customer.update({
      where: { id },
      data: {
        notes: updatedNotes,
        followUpDate: followUpDate !== undefined ? followUpDate : customer.followUpDate,
      },
    });
  }
}
