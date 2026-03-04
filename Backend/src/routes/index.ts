import { Router } from 'express';
import authRoutes from './auth.routes';
import posterRoutes from './poster.routes';
import templateRoutes from './template.routes';
import adminRoutes from './admin.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/posters', posterRoutes);
router.use('/templates', templateRoutes);
router.use('/admin', adminRoutes);

export default router;
