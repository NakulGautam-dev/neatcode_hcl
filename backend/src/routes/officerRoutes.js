// server/src/routes/officerRoutes.js
import { Router } from 'express';
import { OfficerController } from '../controllers/officerController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { officerDecisionSchema } from '../validators/officerValidator.js';

const router = Router();

// GET /api/v1/officer/applications - Triage queue with filtering
router.get('/', OfficerController.getQueue);

// GET /api/v1/officer/applications/:trackingId - Deep review package
router.get('/:trackingId', OfficerController.getDetail);

// POST /api/v1/officer/applications/:trackingId/decision - Submit decision with Zod validation
router.post('/:trackingId/decision', validateBody(officerDecisionSchema), OfficerController.makeDecision);

export default router;
