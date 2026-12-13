const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const JobsValidator = require('../../validator/jobs');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/jobs',
    authenticate,
    JobsValidator.validateJobPayload,
    asyncHandler(handler.postJobHandler),
  );
  router.get('/jobs/company/:companyId', asyncHandler(handler.getJobsByCompanyHandler));
  router.get('/jobs/category/:categoryId', asyncHandler(handler.getJobsByCategoryHandler));
  router.get('/jobs', asyncHandler(handler.getJobsHandler));
  router.get('/jobs/:id', asyncHandler(handler.getJobByIdHandler));
  router.put(
    '/jobs/:id',
    authenticate,
    JobsValidator.validateJobPayload,
    asyncHandler(handler.putJobHandler),
  );
  router.delete('/jobs/:id', authenticate, asyncHandler(handler.deleteJobHandler));

  return router;
};

module.exports = routes;
