const validate = require('../../middleware/validate');
const { CompanyPayloadSchema } = require('./schema');

module.exports = {
  validateCompanyPayload: validate(CompanyPayloadSchema),
};
