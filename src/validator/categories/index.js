const validate = require('../../middleware/validate');
const { CategoryPayloadSchema } = require('./schema');

module.exports = {
  validateCategoryPayload: validate(CategoryPayloadSchema),
};
