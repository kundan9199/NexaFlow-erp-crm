import { Response, NextFunction } from 'express';
import { ChallanService } from '../services/challan.service';
import { AuthenticatedRequest } from '../types';

export class ChallanController {
  static async getChallans(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { search, status, customerId, page, limit } = req.query;
      const result = await ChallanService.getChallans({
        search: search as string,
        status: status as any,
        customerId: customerId as string,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      return res.status(200).json({
        success: true,
        data: result.challans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getChallanById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.getChallanById(req.params.id);
      return res.status(200).json({
        success: true,
        data: challan,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.createChallan(req.body, req.user!.id);
      return res.status(201).json({
        success: true,
        data: challan,
      });
    } catch (error) {
      next(error);
    }
  }

  static async confirmChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.confirmChallan(req.params.id, req.user!.id);
      return res.status(200).json({
        success: true,
        message: 'Challan confirmed and stock updated successfully',
        data: challan,
      });
    } catch (error) {
      next(error);
    }
  }

  static async cancelChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.cancelChallan(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'Challan cancelled successfully',
        data: challan,
      });
    } catch (error) {
      next(error);
    }
  }
}
