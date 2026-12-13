// Every error leaves the API in one shape: { message, code }
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}`, code: 'NOT_FOUND' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Duplicate key from a unique index
  if (err.code === 11000) {
    if (err.keyPattern?.email) {
      return res.status(409).json({ message: 'An account with this email already exists', code: 'EMAIL_TAKEN' });
    }
    return res.status(409).json({ message: 'That time was just taken. Please pick another slot.', code: 'SLOT_TAKEN' });
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message, code: 'VALIDATION' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id', code: 'BAD_ID' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error', code: err.code || 'SERVER' });
}

// Wraps async handlers so thrown errors reach errorHandler
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function httpError(status, message, code) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}
