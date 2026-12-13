const validate = require('../../middleware/validate');
const { JobPayloadSchema } = require('./schema');

module.exports = {
  validateJobPayload: validate(JobPayloadSchema),
};
