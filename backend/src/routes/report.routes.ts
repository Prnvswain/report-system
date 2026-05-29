import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Teacher
router.get('/classes', authorize('TEACHER'), reportController.getClasses);
router.get('/subjects', authorize('TEACHER'), reportController.getSubjects);
router.get('/draft/today', authorize('TEACHER'), reportController.getTodayDraft);
router.post('/save-draft', authorize('TEACHER'), reportController.saveDraft);
router.post('/submit', authorize('TEACHER'), reportController.submit);
router.get('/my', authorize('TEACHER'), reportController.getMyReports);

// Admin downloads (before :id)
router.get('/download/csv/:id', authorize('ADMIN'), reportController.downloadCsv);
router.get('/download/pdf/:id', authorize('ADMIN'), reportController.downloadPdf);

// Admin bulk export
router.get('/export/csv', authorize('ADMIN'), reportController.exportCsv);
router.get('/export/pdf', authorize('ADMIN'), reportController.exportPdf);

// Admin list & detail
router.get('/', authorize('ADMIN'), reportController.list);
router.get('/:id', authorize('ADMIN'), reportController.getById);

export default router;
