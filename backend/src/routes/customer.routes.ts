import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createCustomerSchema, updateCustomerSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// View customers: ADMIN, SALES, ACCOUNTS
router.get(
  '/',
  authorize(Role.ADMIN, Role.SALES, Role.ACCOUNTS),
  CustomerController.getCustomers
);

router.get(
  '/:id',
  authorize(Role.ADMIN, Role.SALES, Role.ACCOUNTS),
  CustomerController.getCustomerById
);

// Create/Edit customers: ADMIN, SALES
router.post(
  '/',
  authorize(Role.ADMIN, Role.SALES),
  validate(createCustomerSchema),
  CustomerController.createCustomer
);

router.put(
  '/:id',
  authorize(Role.ADMIN, Role.SALES),
  validate(updateCustomerSchema),
  CustomerController.updateCustomer
);

router.post(
  '/:id/follow-up',
  authorize(Role.ADMIN, Role.SALES),
  CustomerController.addFollowUpNote
);

// Delete customer: ADMIN only
router.delete(
  '/:id',
  authorize(Role.ADMIN),
  CustomerController.deleteCustomer
);

export default router;
