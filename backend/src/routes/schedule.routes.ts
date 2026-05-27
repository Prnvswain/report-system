import { Router } from 'express';
import { scheduleController, upload } from '../controllers/schedule.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/today', authenticate, authorize('TEACHER'), scheduleController.getToday);

router.use(authenticate);

router.post('/conflicts', authorize('ADMIN'), scheduleController.detectConflicts);

router.use(authorize('ADMIN'));

router.get('/', scheduleController.list);
router.get('/active', scheduleController.getActive);
router.post('/', scheduleController.createManual);
router.post('/upload/preview', upload.single('file'), scheduleController.uploadPreview);
router.post('/upload/confirm', scheduleController.confirmImport);
router.post('/generate', scheduleController.generate);

export default router;
