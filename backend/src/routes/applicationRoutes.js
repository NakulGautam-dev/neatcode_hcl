// server/src/routes/applicationRoutes.js
import { Router } from 'express';
import { ApplicationController } from '../controllers/applicationController.js';
import { DocumentController } from '../controllers/documentController.js';
import { VerificationController } from '../controllers/verificationController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { createApplicationSchema } from '../validators/applicationValidator.js';

const router = Router();

// ==========================================
// 1. Core Application Intake Endpoints
// ==========================================
// POST /api/v1/applications - Submit application with Zod validation
router.post('/', validateBody(createApplicationSchema), ApplicationController.createApplication);

// GET /api/v1/applications - List all applications
router.get('/', ApplicationController.listApplications);

// GET /api/v1/applications/:trackingId - Get application by tracking ID
router.get('/:trackingId', ApplicationController.getApplication);

// ==========================================
// 2. Document Upload & Storage Endpoints
// ==========================================
// POST /api/v1/applications/:trackingId/documents - Upload document (file or text)
router.post('/:trackingId/documents', upload.single('file'), DocumentController.uploadDocument);

// GET /api/v1/applications/:trackingId/documents - List attached documents
router.get('/:trackingId/documents', DocumentController.listDocuments);

// ==========================================
// 3. AI Verification & Discrepancy Endpoints
// ==========================================
// POST /api/v1/applications/:trackingId/verify - Execute AI verification
router.post('/:trackingId/verify', VerificationController.verifyApplication);

// GET /api/v1/applications/:trackingId/verification - Get verification results
router.get('/:trackingId/verification', VerificationController.getVerification);

export default router;
