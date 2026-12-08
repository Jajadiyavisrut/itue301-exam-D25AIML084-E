function notFound(req, res) {
  res.status(404).json({ success: false, message: 'API route not found.' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) {
    const fields = error.keyPattern ?? {};
    const message = fields.email ? 'An account with that email already exists.'
      : fields.medicalRegistrationNo ? 'That medical registration number is already registered.'
        : fields.timeSlot ? 'This time slot is already booked.'
          : 'A record with those details already exists.';
    return res.status(409).json({ success: false, message });
  }
  if (error.name === 'ValidationError') {
    const rules = { required: 'is required', enum: 'is not an allowed option', regexp: 'has an invalid format', maxlength: 'is too long', min: 'is below the minimum', max: 'exceeds the maximum' };
    const errors = Object.entries(error.errors).map(([field, detail]) =>
      `${field} ${rules[detail.kind] ?? 'is invalid'}.`);
    return res.status(400).json({ success: false, message: errors.join(' '), errors });
  }
  if (error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'The request contains an invalid value.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'The request body is too large.' });
  }
  console.error('Unexpected API error:', error.name);
  res.status(500).json({ success: false, message: 'An unexpected error occurred.' });
}

module.exports = { notFound, errorHandler };
