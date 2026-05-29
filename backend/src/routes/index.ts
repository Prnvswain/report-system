import { Router } from 'express';
import authRoutes from './auth.routes';
import teacherRoutes from './teacher.routes';
import classRoutes from './class.routes';
import scheduleRoutes from './subject.routes';
import reportRoutes from './report.routes';
import superAdminRoutes from './superadmin.routes';
import analyticsRoutes from './analytics.routes';
import notificationRoutes from './notification.routes';
import subjectRoutes from './subject.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/teachers', teacherRoutes);
router.use('/classes', classRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/reports', reportRoutes);
router.use('/super-admin', superAdminRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/subjects', subjectRoutes);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
