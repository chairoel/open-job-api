const success = (res, { statusCode = 200, data, message } = {}) => {
  const body = { status: 'success' };

  if (message !== undefined) {
    body.message = message;
  }

  if (data !== undefined) {
    body.data = data;
  }

  return res.status(statusCode).json(body);
};

const failed = (res, { statusCode, message }) => res.status(statusCode).json({
  status: 'failed',
  message,
});

module.exports = { success, failed };
