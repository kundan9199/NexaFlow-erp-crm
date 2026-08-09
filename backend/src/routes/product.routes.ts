import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// View products: All roles (ADMIN, SALES, WAREHOUSE, ACCOUNTS)
router.get(
  '/',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ProductController.getProducts
);

router.get(
  '/low-stock',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ProductController.getLowStockProducts
);

router.get(
  '/:id',
  authorize(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ProductController.getProductById
);

// Manage products (Create/Update): ADMIN, WAREHOUSE
router.post(
  '/',
  authorize(Role.ADMIN, Role.WAREHOUSE),
  validate(createProductSchema),
  ProductController.createProduct
);

router.put(
  '/:id',
  authorize(Role.ADMIN, Role.WAREHOUSE),
  validate(updateProductSchema),
  ProductController.updateProduct
);

export default router;
