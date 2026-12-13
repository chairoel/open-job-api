const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const ApplicationsValidator = require('../../validator/applications');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/applications',
    authenticate,
    ApplicationsValidator.validatePostApplicationPayload,
    asyncHandler(handler.postApplicationHandler),
  );
  router.get('/applications/user/:userId', authenticate, asyncHandler(handler.getApplicationsByUserHandler));
  router.get('/applications/job/:jobId', authenticate, asyncHandler(handler.getApplicationsByJobHandler));
  router.get('/applications', authenticate, asyncHandler(handler.getApplicationsHandler));
  router.get('/applications/:id', authenticate, asyncHandler(handler.getApplicationByIdHandler));
  router.put(
    '/applications/:id',
    authenticate,
    ApplicationsValidator.validatePutApplicationPayload,
    asyncHandler(handler.putApplicationHandler),
  );
  router.delete('/applications/:id', authenticate, asyncHandler(handler.deleteApplicationHandler));

  return router;
};

module.exports = routes;
