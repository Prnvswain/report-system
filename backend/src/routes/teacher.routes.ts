import { Router } from 'express';
import { teacherController } from '../controllers/teacher.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', teacherController.list);
router.post('/', teacherController.create);
router.get('/:id', teacherController.getById);
router.put('/:id', teacherController.update);
router.patch('/:id/approve', teacherController.approve);
router.patch('/:id/disable', teacherController.disable);
router.patch('/:id/enable', teacherController.enable);
router.delete('/:id', teacherController.remove);
// Add this line in teacher.routes.ts after router.post('/', teacherController.create);

router.post('/bulk', teacherController.bulkCreate);

export default router;
