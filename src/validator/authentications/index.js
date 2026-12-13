const validate = require('../../middleware/validate');
const {
  PostAuthenticationPayloadSchema,
  PutAuthenticationPayloadSchema,
  DeleteAuthenticationPayloadSchema,
} = require('./schema');

module.exports = {
  validatePostAuthenticationPayload: validate(PostAuthenticationPayloadSchema),
  validatePutAuthenticationPayload: validate(PutAuthenticationPayloadSchema),
  validateDeleteAuthenticationPayload: validate(DeleteAuthenticationPayloadSchema),
};
