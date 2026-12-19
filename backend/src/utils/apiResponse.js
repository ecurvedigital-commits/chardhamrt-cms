export function ok(res, data = null, message = 'Success', status = 200) {
  return res.status(status).json({
    success: true,
    data,
    message,
  });
}

export function fail(res, message = 'Error', status = 500, errors = undefined) {
  const payload = {
    success: false,
    data: null,
    message,
  };
  if (errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(status).json(payload);
}

export class AppError extends Error {
  constructor(message, statusCode = 400, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
