import { Router } from 'express';
import { StockController } from '../controllers/stock.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createStockMovementSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// View stock movements: ADMIN, SALES, WAREHOUSE
router.get(
  '/movements',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE),
  StockController.getMovements
);

// Create stock movement: ADMIN, WAREHOUSE (No ACCOUNTS or SALES directly creating manual movements unless authorized)
router.post(
  '/movements',
  authorize(Role.ADMIN, Role.WAREHOUSE),
  validate(createStockMovementSchema),
  StockController.createMovement
);

export default router;
