const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');

const routes = (handler) => {
  const router = express.Router();

  router.get('/profile/applications', authenticate, asyncHandler(handler.getProfileApplicationsHandler));
  router.get('/profile/bookmarks', authenticate, asyncHandler(handler.getProfileBookmarksHandler));
  router.get('/profile', authenticate, asyncHandler(handler.getProfileHandler));

  return router;
};

module.exports = routes;
