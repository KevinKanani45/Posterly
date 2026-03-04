import { Router } from 'express';
import { TemplateController } from '../modules/template/template.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', TemplateController.list);
router.get('/:id', TemplateController.getById);

// Admin only routes
router.post('/', authenticate, requireAdmin, TemplateController.create);
router.put('/:id', authenticate, requireAdmin, TemplateController.update);
router.delete('/:id', authenticate, requireAdmin, TemplateController.delete);

export default router;
