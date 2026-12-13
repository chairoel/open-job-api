const { nanoid } = require('nanoid');
const { success } = require('../../utils/response');
const InvariantError = require('../../exceptions/InvariantError');

class DocumentsHandler {
  constructor() {
    this.postDocumentHandler = this.postDocumentHandler.bind(this);
  }

  async postDocumentHandler(req, res) {
    if (!req.file) {
      throw new InvariantError('File is required');
    }

    return success(res, {
      statusCode: 201,
      data: {
        documentId: `document-${nanoid(16)}`,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      },
    });
  }
}

module.exports = DocumentsHandler;
