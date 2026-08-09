import { Response, NextFunction } from 'express';
import { StockService } from '../services/stock.service';
import { AuthenticatedRequest } from '../types';

export class StockController {
  static async getMovements(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { productId, type, page, limit } = req.query;
      const result = await StockService.getMovements({
        productId: productId as string,
        type: type as any,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      return res.status(200).json({
        success: true,
        data: result.movements,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createMovement(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const movement = await StockService.createMovement(req.body, req.user!.id);
      return res.status(201).json({
        success: true,
        data: movement,
      });
    } catch (error) {
      next(error);
    }
  }
}
