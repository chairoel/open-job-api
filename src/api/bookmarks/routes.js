const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');

const routes = (handler) => {
  const router = express.Router();

  router.post('/jobs/:jobId/bookmark', authenticate, asyncHandler(handler.postBookmarkHandler));
  router.get('/jobs/:jobId/bookmark/:id', authenticate, asyncHandler(handler.getBookmarkByIdHandler));
  router.delete('/jobs/:jobId/bookmark', authenticate, asyncHandler(handler.deleteBookmarkHandler));
  router.get('/bookmarks', authenticate, asyncHandler(handler.getBookmarksHandler));

  return router;
};

module.exports = routes;
