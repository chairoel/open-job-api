const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const authenticate = require('../../middleware/authentication');
const AuthenticationsValidator = require('../../validator/authentications');

const routes = (handler) => {
  const router = express.Router();

  router.post(
    '/authentications',
    AuthenticationsValidator.validatePostAuthenticationPayload,
    asyncHandler(handler.postAuthenticationHandler),
  );
  router.put(
    '/authentications',
    AuthenticationsValidator.validatePutAuthenticationPayload,
    asyncHandler(handler.putAuthenticationHandler),
  );
  router.delete(
    '/authentications',
    authenticate,
    AuthenticationsValidator.validateDeleteAuthenticationPayload,
    asyncHandler(handler.deleteAuthenticationHandler),
  );

  return router;
};

module.exports = routes;
