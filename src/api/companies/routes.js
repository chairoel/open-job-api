const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const CompaniesValidator = require('../../validator/companies');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/companies',
    authenticate,
    CompaniesValidator.validateCompanyPayload,
    asyncHandler(handler.postCompanyHandler),
  );
  router.get('/companies', asyncHandler(handler.getCompaniesHandler));
  router.get('/companies/:id', asyncHandler(handler.getCompanyByIdHandler));
  router.put(
    '/companies/:id',
    authenticate,
    CompaniesValidator.validateCompanyPayload,
    asyncHandler(handler.putCompanyHandler),
  );
  router.delete('/companies/:id', authenticate, asyncHandler(handler.deleteCompanyHandler));

  return router;
};

module.exports = routes;
