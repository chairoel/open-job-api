const fs = require('fs');
const { success } = require('../../utils/response');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const { storedFilePath } = require('./upload');

class DocumentsHandler {
  constructor(service) {
    this._service = service;

    this.postDocumentHandler = this.postDocumentHandler.bind(this);
    this.getDocumentsHandler = this.getDocumentsHandler.bind(this);
    this.getDocumentByIdHandler = this.getDocumentByIdHandler.bind(this);
    this.deleteDocumentHandler = this.deleteDocumentHandler.bind(this);
  }

  async postDocumentHandler(req, res) {
    if (!req.file) {
      throw new InvariantError('File is required');
    }

    const filePath = storedFilePath(req.file.filename);

    try {
      const document = await this._service.addDocument({
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        userId: req.auth.id,
      });

      return success(res, {
        statusCode: 201,
        data: {
          documentId: document.id,
          filename: document.filename,
          originalName: document.originalName,
          size: document.size,
        },
      });
    } catch (error) {
      await fs.promises.unlink(filePath).catch(() => {});
      throw error;
    }
  }

  async getDocumentsHandler(req, res) {
    const documents = await this._service.getDocuments();

    return success(res, { data: { documents } });
  }

  async getDocumentByIdHandler(req, res) {
    const document = await this._service.getDocumentById(req.params.id);
    const filePath = storedFilePath(document.filename);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundError('Dokumen tidak ditemukan');
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${document.filename}"`);
    fs.createReadStream(filePath).pipe(res);
    return undefined;
  }

  async deleteDocumentHandler(req, res) {
    const document = await this._service.getDocumentById(req.params.id);
    await this._service.deleteDocument(document.id);
    await fs.promises.unlink(storedFilePath(document.filename)).catch((error) => {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    });

    return success(res);
  }
}

module.exports = DocumentsHandler;
