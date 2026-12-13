const multer = require('multer');
const ClientError = require('../exceptions/ClientError');
const { failed } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.isJoi) {
    return failed(res, { statusCode: 400, message: err.message });
  }

  if (err.type === 'entity.parse.failed') {
    return failed(res, { statusCode: 400, message: 'Payload JSON tidak valid' });
  }

  if (err instanceof ClientError) {
    return failed(res, { statusCode: err.statusCode, message: err.message });
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran berkas maksimal 5 MB'
      : err.message;

    return failed(res, { statusCode: 400, message });
  }

  console.error(err);
  return failed(res, {
    statusCode: 500,
    message: 'Terjadi kegagalan pada server',
  });
};

module.exports = errorHandler;
