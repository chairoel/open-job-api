const InvariantError = require('../exceptions/InvariantError');

const validate = (schema) => (req, res, next) => {
  const payload = req.body === undefined || req.body === null ? {} : req.body;

  if (typeof payload !== 'object' || Array.isArray(payload)) {
    return next(new InvariantError('Payload harus berupa objek'));
  }

  const { error, value } = schema.validate(payload, {
    abortEarly: true,
    allowUnknown: false,
    stripUnknown: true,
    convert: false,
  });

  if (error) {
    return next(error);
  }

  req.body = value;
  return next();
};

module.exports = validate;
