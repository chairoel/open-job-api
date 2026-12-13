const Joi = require('joi');

const INT4_MAX = 2147483647;

const salary = Joi.number().integer().min(0).max(INT4_MAX).allow(null);

const JobPayloadSchema = Joi.object({
  company_id: Joi.string().min(1).required(),
  category_id: Joi.string().min(1).required(),
  title: Joi.string().min(1).required(),
  description: Joi.string().min(1).required(),
  job_type: Joi.string().valid('full-time').required(),
  experience_level: Joi.string().valid('senior', 'mid').required(),
  location_type: Joi.string().valid('remote', 'onsite').required(),
  location_city: Joi.string().allow('', null),
  salary_min: salary,
  salary_max: salary,
  is_salary_visible: Joi.boolean().allow(null),
  status: Joi.string().valid('open', 'close').required(),
}).custom((value, helpers) => {
  const { salary_min: min, salary_max: max } = value;

  if (min != null && max != null && max < min) {
    return helpers.message('salary_max harus lebih besar atau sama dengan salary_min');
  }

  return value;
});

module.exports = { JobPayloadSchema };
