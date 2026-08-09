import { Router } from 'express';
import { ChallanController } from '../controllers/challan.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createChallanSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// View challans: All roles
router.get(
  '/',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ChallanController.getChallans
);

router.get(
  '/:id',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ChallanController.getChallanById
);

// Create draft challan: ADMIN, SALES
router.post(
  '/',
  authorize(Role.ADMIN, Role.SALES),
  validate(createChallanSchema),
  ChallanController.createChallan
);

// Confirm challan (Triggers stock deduction inside atomic transaction): ADMIN, SALES
router.patch(
  '/:id/confirm',
  authorize(Role.ADMIN, Role.SALES),
  ChallanController.confirmChallan
);

// Cancel draft challan: ADMIN, SALES
router.patch(
  '/:id/cancel',
  authorize(Role.ADMIN, Role.SALES),
  ChallanController.cancelChallan
);

export default router;
