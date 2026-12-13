const validate = require('../../middleware/validate');
const { UserPayloadSchema } = require('./schema');

module.exports = {
  validateUserPayload: validate(UserPayloadSchema),
};
