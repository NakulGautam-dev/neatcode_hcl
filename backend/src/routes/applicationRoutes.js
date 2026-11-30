// server/src/routes/applicationRoutes.js
import { Router } from 'express';
import { ApplicationController } from '../controllers/applicationController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { createApplicationSchema } from '../validators/applicationValidator.js';

const router = Router();

// POST /api/v1/applications - Submit application with Zod validation
router.post('/', validateBody(createApplicationSchema), ApplicationController.createApplication);

// GET /api/v1/applications - List all applications
router.get('/', ApplicationController.listApplications);

// GET /api/v1/applications/:trackingId - Get application by tracking ID
router.get('/:trackingId', ApplicationController.getApplication);

export default router;
