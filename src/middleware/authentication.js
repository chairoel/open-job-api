const jwt = require('jsonwebtoken');
const AuthenticationError = require('../exceptions/AuthenticationError');

const authenticate = (req, res, next) => {
  const header = req.get('authorization');

  if (!header) {
    return next(new AuthenticationError('Anda tidak berhak mengakses resource ini'));
  }

  const match = header.match(/^Bearer\s+(.+)$/i);

  if (!match || !match[1].trim()) {
    return next(new AuthenticationError('Anda tidak berhak mengakses resource ini'));
  }

  try {
    const payload = jwt.verify(match[1].trim(), process.env.ACCESS_TOKEN_KEY);

    if (!payload || typeof payload.id !== 'string' || payload.id.length === 0) {
      return next(new AuthenticationError('Access token tidak valid'));
    }

    req.auth = { id: payload.id };
    return next();
  } catch (error) {
    return next(new AuthenticationError('Access token tidak valid'));
  }
};

module.exports = authenticate;
