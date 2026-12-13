const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const { upload } = require('./upload');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/documents',
    authenticate,
    upload.single('document'),
    asyncHandler(handler.postDocumentHandler),
  );
  router.get('/documents', asyncHandler(handler.getDocumentsHandler));
  router.get('/documents/:id', asyncHandler(handler.getDocumentByIdHandler));
  router.delete(
    '/documents/:id',
    authenticate,
    asyncHandler(handler.deleteDocumentHandler),
  );

  return router;
};

module.exports = routes;
