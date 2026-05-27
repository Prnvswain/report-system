import { Router } from 'express';
import { superAdminController } from '../controllers/superadmin.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('SUPER_ADMIN'));

router.get('/stats', superAdminController.getStats);
router.get('/schools', superAdminController.getSchools);
router.get('/schools/:id', superAdminController.getSchoolById);
router.get('/admins', superAdminController.getAdmins);
router.get('/admins/:id', superAdminController.getAdminById);
router.get('/teachers', superAdminController.getTeachers);

export default router;
