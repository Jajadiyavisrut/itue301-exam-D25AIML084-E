const validBcryptInput = (value) => typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= 72;
const strongPassword = (value) => validBcryptInput(value)
  && /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s]).{8,}$/u.test(value);

module.exports = { validBcryptInput, strongPassword };
