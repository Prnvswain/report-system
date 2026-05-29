import { Router } from 'express';
import { subjectController } from '../controllers/subject.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', subjectController.list);
router.post('/', subjectController.create);
router.delete('/:id', subjectController.remove);

export default router;