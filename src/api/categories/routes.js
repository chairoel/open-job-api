const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const CategoriesValidator = require('../../validator/categories');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/categories',
    authenticate,
    CategoriesValidator.validateCategoryPayload,
    asyncHandler(handler.postCategoryHandler),
  );
  router.get('/categories', asyncHandler(handler.getCategoriesHandler));
  router.get('/categories/:id', asyncHandler(handler.getCategoryByIdHandler));
  router.put(
    '/categories/:id',
    authenticate,
    CategoriesValidator.validateCategoryPayload,
    asyncHandler(handler.putCategoryHandler),
  );
  router.delete('/categories/:id', authenticate, asyncHandler(handler.deleteCategoryHandler));

  return router;
};

module.exports = routes;
