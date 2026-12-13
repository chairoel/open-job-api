const Joi = require('joi');

const CompanyPayloadSchema = Joi.object({
  name: Joi.string().min(1).required(),
  location: Joi.string().min(1).required(),
  description: Joi.string().allow('', null),
});

module.exports = { CompanyPayloadSchema };
