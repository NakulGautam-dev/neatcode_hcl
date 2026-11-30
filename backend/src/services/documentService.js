// server/src/services/documentService.js
import { ApplicationModel } from '../models/Application.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

export class DocumentService {
  /**
   * Uploads and attaches a document to an existing application.
   */
  static async uploadDocument(trackingId, { docType, file, rawText, metadata }) {
    if (!docType || !['ID_PROOF', 'INCOME_CERT'].includes(docType)) {
      throw new AppError("Invalid docType. Must be 'ID_PROOF' or 'INCOME_CERT'", 400);
    }

    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application with tracking ID '${trackingId}' not found`, 404);
    }

    const documentPayload = {
      docType,
      originalFileName: file?.originalname || `${docType.toLowerCase()}_synthetic.txt`,
      fileStoragePath: file?.path || null,
      mimeType: file?.mimetype || 'text/plain',
      fileSize: file?.size || (rawText ? rawText.length : 0),
      rawText: rawText || null,
      metadata: metadata || null,
      uploadedAt: new Date(),
    };

    const updatedApp = await ApplicationModel.addDocument(trackingId, documentPayload);
    logger.info(`Document '${docType}' attached to application '${trackingId}'`);

    return {
      trackingId,
      document: documentPayload,
      totalDocuments: updatedApp.documents.length,
    };
  }

  /**
   * Retrieves all documents associated with an application.
   */
  static async getDocuments(trackingId) {
    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application with tracking ID '${trackingId}' not found`, 404);
    }
    return app.documents || [];
  }
}
