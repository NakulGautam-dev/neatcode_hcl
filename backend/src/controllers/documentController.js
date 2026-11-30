// server/src/controllers/documentController.js
import { DocumentService } from '../services/documentService.js';
import { successResponse } from '../utils/responseFormatter.js';

export class DocumentController {
  /**
   * POST /api/v1/applications/:trackingId/documents
   * Attaches a document (file or synthetic payload) to an application.
   */
  static async uploadDocument(req, res, next) {
    try {
      const { trackingId } = req.params;
      const { docType, rawText, metadata } = req.body;
      const file = req.file;

      const result = await DocumentService.uploadDocument(trackingId, {
        docType,
        file,
        rawText,
        metadata: typeof metadata === 'string' ? JSON.parse(metadata) : metadata,
      });

      return successResponse(res, result, 'Document uploaded and attached successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/applications/:trackingId/documents
   * Retrieves all attached documents for an application.
   */
  static async listDocuments(req, res, next) {
    try {
      const { trackingId } = req.params;
      const documents = await DocumentService.getDocuments(trackingId);
      return successResponse(res, documents, 'Documents retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}
