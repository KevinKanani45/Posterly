import { Router } from 'express';
import { AdminController } from '../modules/admin/admin.controller';
import { TemplateController } from '../modules/template/template.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/users', AdminController.listUsers);
router.put('/users/:id/status', AdminController.updateUserStatus);
router.get('/stats', AdminController.getStats);
router.get('/ai-config', AdminController.getAIConfig);
router.put('/ai-config', AdminController.updateAIConfig);
router.get('/ai-requests', AdminController.listAIRequests);

// Template management
router.get('/templates', TemplateController.list);
router.get('/templates/:id', TemplateController.getById);
router.post('/templates', TemplateController.create);
router.put('/templates/:id', TemplateController.update);
router.delete('/templates/:id', TemplateController.delete);

export default router;
