const errorHandler = (err, req, res, next) => {
  const errorStatus = Number(err.statusCode || err.status);
  const statusCode = Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
    ? errorStatus
    : Number.isInteger(res.statusCode) && res.statusCode >= 400 && res.statusCode <= 599
      ? res.statusCode
      : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = errorHandler;   