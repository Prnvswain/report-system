import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', authorize('TEACHER'), reportController.submit);
router.get('/my', authorize('TEACHER'), reportController.getMyReports);

router.get('/', authorize('ADMIN'), reportController.list);
router.get('/export/csv', authorize('ADMIN'), reportController.exportCsv);
router.get('/export/pdf', authorize('ADMIN'), reportController.exportPdf);

export default router;
