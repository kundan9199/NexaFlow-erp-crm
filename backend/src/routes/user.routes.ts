import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createUserSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate, authorize(Role.ADMIN));

router.get('/', UserController.getUsers);
router.post('/', validate(createUserSchema), UserController.createUser);
router.patch('/:id/role', UserController.updateUserRole);

export default router;
