import { Router } from 'express';
import { classController } from '../controllers/class.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', classController.list);
router.post('/', classController.create);
router.get('/subjects/list', classController.listSubjects);
router.post('/subjects', classController.createSubject);
router.get('/:id', classController.getById);
router.put('/:id', classController.update);
router.delete('/:id', classController.remove);

export default router;
