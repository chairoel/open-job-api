const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const UsersValidator = require('../../validator/users');

const routes = (handler) => {
  const router = express.Router();

  router.post('/users', UsersValidator.validateUserPayload, asyncHandler(handler.postUserHandler));
  router.get('/users/:id', asyncHandler(handler.getUserByIdHandler));

  return router;
};

module.exports = routes;
