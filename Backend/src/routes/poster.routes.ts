import { Router } from 'express';
import { PosterController } from '../modules/poster/poster.controller';
import { authenticate } from '../middleware/auth.middleware';
import { posterCreationValidation, posterUpdateValidation } from '../middleware/validation.middleware';

const router = Router();

router.post('/create', authenticate, posterCreationValidation, PosterController.create);
router.get('/', authenticate, PosterController.list);
router.get('/:id', authenticate, PosterController.getById);
router.put('/:id', authenticate, posterUpdateValidation, PosterController.update);
router.delete('/:id', authenticate, PosterController.delete);
router.post('/:id/duplicate', authenticate, PosterController.duplicate);
router.post('/:id/regenerate', authenticate, PosterController.regenerate);
router.post('/:id/export', authenticate, PosterController.export);

export default router;
