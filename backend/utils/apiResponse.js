const successResponse = (res, data = {}, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({
    success: true,
    message,
    ...data,
  });

const errorResponse = (res, message = 'Internal server error', statusCode = 500, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

module.exports = { successResponse, errorResponse };
