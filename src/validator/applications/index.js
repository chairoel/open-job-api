const validate = require('../../middleware/validate');
const {
  PostApplicationPayloadSchema,
  PutApplicationPayloadSchema,
} = require('./schema');

module.exports = {
  validatePostApplicationPayload: validate(PostApplicationPayloadSchema),
  validatePutApplicationPayload: validate(PutApplicationPayloadSchema),
};
