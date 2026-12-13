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

  return router;
};

module.exports = routes;
