export const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export function passwordChecks(password) {
  return {
    longEnough: [...password].length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password),
    withinLimit: new TextEncoder().encode(password).length <= 72,
  }
}

export function passwordError(password) {
  const { longEnough, withinLimit } = passwordChecks(password)
  if (!longEnough) return 'Enter at least 8 characters.'
  if (!withinLimit) return 'Use a password of 72 UTF-8 bytes or fewer.'
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s]).{8,}$/u.test(password)) {
    return 'Include an uppercase letter, a lowercase letter, a number, and a special character.'
  }
  return ''
}
